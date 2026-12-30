/**
 * DashboardController.js - אזור אישי: רשימת מעקב וכתבות שמורות.
 * נכתב בעזרת כלי AI (Claude).
 */
import { BaseController } from './BaseController.js';
import { renderDashboardView } from '../views/Dashboard.js';
import { ApiService } from '../services/ApiService.js';
import { Stock } from '../models/Stock.js';

export class DashboardController extends BaseController {
    async load() {
        this.sector = '';
        this.filtered = null;
        this.favorites = this.app.user ? await ApiService.get('/favorites') : [];
    }

    view() {
        const { user } = this.app;
        return renderDashboardView({
            user,
            stocks: this.filtered ?? user?.watchlist.items,
            sector: this.sector,
            favorites: this.favorites
        });
    }

    /** הסינון נעשה בשאילתת SQL בשרת */
    async filterBy(sector) {
        this.sector = sector;
        this.filtered = sector
            ? (await ApiService.get(`/watchlist?sector=${encodeURIComponent(sector)}`)).map(data => new Stock(data))
            : null;
        this.app.render();
    }

    get actions() {
        return {
            'add-stock': async form => {
                const button = form.querySelector('button');
                button.disabled = true;
                try {
                    await this.app.addToWatchlist(form.elements.symbol.value);
                    await this.filterBy('');
                } finally {
                    button.disabled = false;
                }
            },
            unwatch: async button => {
                await this.app.removeFromWatchlist(button.dataset.symbol);
                const hasSector = this.app.user.watchlist.getSectors().includes(this.sector);
                await this.filterBy(hasSector ? this.sector : '');
            },
            filter: select => this.filterBy(select.value),
            'remove-article': async button => {
                await ApiService.delete(`/favorites/${button.dataset.id}`);
                this.favorites = this.favorites.filter(article => article.id !== Number(button.dataset.id));
                this.app.render();
            }
        };
    }
}
