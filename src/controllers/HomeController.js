/**
 * HomeController.js - עמוד הבית: מניות, חיפוש וחדשות.
 * נכתב בעזרת כלי AI (Claude).
 */
import { BaseController } from './BaseController.js';
import { renderHomeView } from '../views/Home.js';
import { ApiService } from '../services/ApiService.js';

export class HomeController extends BaseController {
    query = '';
    sector = '';
    news = [];
    newsMessage = 'טוען חדשות...';

    get showsAside() { return true; }

    async load() {
        // החדשות נטענות ברקע, כדי שהמניות יוצגו מיד
        this.loadNews();
        await this.app.loadStocks();
        this.favorites = this.app.user ? await ApiService.get('/favorites') : [];
    }

    async loadNews() {
        try {
            this.news = await ApiService.get('/news');
            this.newsMessage = 'לא נמצאו חדשות.';
        } catch (error) {
            this.newsMessage = error.message;
        }
        if (this.app.controller === this) this.app.render();
    }

    view() {
        return renderHomeView({
            stocks: this.app.stocks.filter(stock => stock.matches(this.query, this.sector)),
            sectors: [...new Set(this.app.stocks.map(stock => stock.sector))].sort(),
            query: this.query,
            sector: this.sector,
            news: this.news,
            newsMessage: this.newsMessage,
            favorites: this.favorites ?? [],
            user: this.app.user
        });
    }

    get actions() {
        return {
            search: input => {
                this.query = input.value;
                const cursor = input.selectionStart;
                this.app.render();
                const next = document.querySelector('#home-search');
                next.focus();
                next.setSelectionRange(cursor, cursor);
            },
            filter: select => {
                this.sector = select.value;
                this.app.render();
            },
            watch: button => this.app.addToWatchlist(button.dataset.symbol),
            'save-article': async button => {
                const { title, url, source, publishedAt } = this.news[Number(button.dataset.index)];
                this.favorites = await ApiService.post('/favorites', { title, url, source, publishedAt });
                this.app.render();
            },
            'remove-article': async button => {
                await ApiService.delete(`/favorites/${button.dataset.id}`);
                this.favorites = this.favorites.filter(article => article.id !== Number(button.dataset.id));
                this.app.render();
            }
        };
    }
}
