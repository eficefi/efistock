/**
 * AdminController.js - ניהול: סימון מניות חמות וסטטיסטיקה על כל המשתמשים.
 * נכתב בעזרת כלי AI (Claude).
 */
import { BaseController } from './BaseController.js';
import { renderAdminView } from '../views/Admin.js';
import { ApiService } from '../services/ApiService.js';

export class AdminController extends BaseController {
    async load() {
        await this.app.loadStocks();
        this.stats = this.app.user?.canManageStocks() ? await ApiService.get('/admin/stats') : null;
    }

    view() { return renderAdminView({ stats: this.stats, stocks: this.app.stocks }); }

    get actions() {
        return {
            'toggle-hot': async button => {
                await ApiService.patch(`/stocks/${encodeURIComponent(button.dataset.symbol)}`, { isHot: button.dataset.hot !== 'true' });
                await this.app.loadStocks();
                this.app.render();
            }
        };
    }
}
