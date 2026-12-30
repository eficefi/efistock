/**
 * DetailsController.js - עמוד מניה: מחיר, גרף וניתוח AI.
 * נכתב בעזרת כלי AI (Claude).
 */
import { BaseController } from './BaseController.js';
import { StockChart } from '../components/StockChart.js';
import { renderStockDetailsView } from '../views/StockDetails.js';
import { ApiService } from '../services/ApiService.js';
import { AiAnalysis } from '../models/AiAnalysis.js';
import { Stock } from '../models/Stock.js';

export class DetailsController extends BaseController {
    get showsAside() { return true; }

    async load(params) {
        await this.app.loadStocks();
        const symbol = params.get('sym') || this.app.stocks[0].symbol;
        const { stock, history, analysis } = await ApiService.get(`/stocks/${encodeURIComponent(symbol)}`);
        this.stock = new Stock(stock);
        this.history = history;
        this.analysis = analysis && new AiAnalysis(analysis);
        this.isAnalyzing = false;
    }

    view() {
        return renderStockDetailsView({
            stock: this.stock,
            hasHistory: this.history.length > 0,
            analysis: this.analysis,
            isAnalyzing: this.isAnalyzing,
            user: this.app.user
        });
    }

    afterRender() {
        this.chart?.destroy();
        const canvas = document.querySelector('#stock-chart');
        if (canvas) {
            this.chart = new StockChart(canvas);
            this.chart.render(this.stock.symbol, this.history);
        }
    }

    get actions() {
        return {
            watch: () => this.app.addToWatchlist(this.stock.symbol),
            unwatch: () => this.app.removeFromWatchlist(this.stock.symbol),
            analyze: async () => {
                const { symbol } = this.stock;
                this.isAnalyzing = true;
                this.app.render();
                try {
                    const analysis = new AiAnalysis(await ApiService.post(`/stocks/${encodeURIComponent(symbol)}/analysis`));
                    if (this.stock.symbol === symbol) this.analysis = analysis;
                } finally {
                    this.isAnalyzing = false;
                    if (this.app.controller === this) this.app.render();
                }
            }
        };
    }
}
