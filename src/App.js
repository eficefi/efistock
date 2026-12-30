/**
 * App.js - מצב האפליקציה, ניתוב בין מסכים וציור העמוד.
 * נכתב בעזרת כלי AI (Claude).
 */
import { AdminController } from './controllers/AdminController.js';
import { AuthController } from './controllers/AuthController.js';
import { DashboardController } from './controllers/DashboardController.js';
import { DetailsController } from './controllers/DetailsController.js';
import { HomeController } from './controllers/HomeController.js';
import { renderNavbar, renderNavigation } from './components/Navbar.js';
import { renderTickerStrip, renderWatchlistAside } from './components/stockLists.js';
import { AdminUser } from './models/AdminUser.js';
import { RegisteredUser } from './models/RegisteredUser.js';
import { Stock } from './models/Stock.js';
import { Watchlist } from './models/Watchlist.js';
import { ApiService } from './services/ApiService.js';
import { drawIcons } from './utils/icons.js';
import { escapeHtml } from './utils/html.js';

export class App {
    user = null;
    stocks = [];

    constructor(container) {
        this.container = container;
        this.routes = {
            home: new HomeController(this),
            details: new DetailsController(this),
            dashboard: new DashboardController(this),
            admin: new AdminController(this),
            auth: new AuthController(this)
        };
    }

    async start() {
        window.addEventListener('hashchange', () => this.navigate());
        if (ApiService.hasToken) {
            try {
                await this.setUser(await ApiService.get('/auth/me'));
            } catch (error) {
                if (error.status === 401) ApiService.clearToken();
                this.notify(error.status === 401 ? 'ההתחברות פגה. צריך להתחבר שוב.' : error.message);
            }
        }
        await this.navigate();
    }

    /** קורא את הכתובת (#route?param=value), טוען את הנתונים של המסך ומצייר אותו */
    async navigate() {
        const [name, query] = location.hash.slice(1).split('?');
        const route = this.routes[name] ? name : 'home';
        const controller = this.routes[route];
        const navigation = this.navigation = Symbol(route);
        try {
            await controller.load(new URLSearchParams(query));
        } catch (error) {
            if (this.navigation === navigation) this.showError(error);
            return;
        }
        if (this.navigation !== navigation) return; // בינתיים עברו למסך אחר
        this.route = route;
        this.controller = controller;
        this.render();
        window.scrollTo(0, 0);
    }

    render() {
        const { showsAside } = this.controller;
        const tickerScroll = document.querySelector('.ticker')?.scrollLeft ?? 0;
        this.container.innerHTML = `
            ${renderNavbar(this.user)}
            <div class="layout">
                ${renderNavigation(this.route, this.user)}
                <main class="content">
                    ${showsAside ? renderTickerStrip(this.stocks, this.route === 'details' ? this.controller.stock.symbol : '') : ''}
                    ${this.controller.view()}
                </main>
                ${showsAside ? renderWatchlistAside(this.user) : ''}
            </div>
            <footer class="footer">EfiStock • מערכת מעקב וניתוח מניות</footer>`;

        const ticker = document.querySelector('.ticker');
        if (ticker) ticker.scrollLeft = tickerScroll;
        this.controller.bind(this.container.querySelector('main'));
        this.container.querySelector('#logout')?.addEventListener('click', () => this.logout());
        this.controller.afterRender();
        drawIcons();
    }

    showError(error) {
        this.container.innerHTML = `
            <div class="empty">
                <h2>לא הצלחנו לטעון את העמוד</h2>
                <p>${escapeHtml(error.message)}</p>
                <div class="btn-row"><a class="btn btn-primary" href="/">לעמוד הבית</a></div>
            </div>`;
    }

    /** מריץ פעולה של המשתמש, ומציג הודעה אם נכשלה */
    async attempt(action) {
        try {
            await action();
        } catch (error) {
            this.notify(error.message);
        }
    }

    notify(message) {
        document.querySelector('.toast')?.remove();
        const toast = Object.assign(document.createElement('div'), { className: 'toast', textContent: message });
        toast.setAttribute('role', 'alert');
        document.body.append(toast);
        setTimeout(() => toast.remove(), 6000);
    }

    // ---------- נתונים משותפים לכמה מסכים ----------

    async loadStocks() {
        this.stocks = (await ApiService.get('/stocks')).map(data => new Stock(data));
    }

    async setUser(data) {
        const watchlist = new Watchlist((await ApiService.get('/watchlist')).map(stock => new Stock(stock)));
        this.user = data.role === 'AdminUser' ? new AdminUser(data, watchlist) : new RegisteredUser(data, watchlist);
    }

    logout() {
        ApiService.clearToken();
        this.user = null;
        if (this.route === 'home') this.navigate();
        else location.hash = '#home';
    }

    async addToWatchlist(symbol) {
        this.user.watchlist.addStock(new Stock(await ApiService.post('/watchlist', { symbol })));
        this.render();
    }

    async removeFromWatchlist(symbol) {
        await ApiService.delete(`/watchlist/${encodeURIComponent(symbol)}`);
        this.user.watchlist.removeStock(symbol);
        this.render();
    }
}
