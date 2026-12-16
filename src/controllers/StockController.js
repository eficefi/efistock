/**
 * StockController.js
 * ------------------
 * בקר לוגיקה עסקית לניהול מניות, שליפת שערים אסינכרונית וסנכרון מול מסד הנתונים.
 */

import { StockApiService } from '../services/StockApiService.js';
import { NewsApiService } from '../services/NewsApiService.js';
import { FirebaseService } from '../services/firebaseService.js';

export class StockController {
    constructor() {
        this.stockApi = new StockApiService();
        this.newsApi = new NewsApiService();
        this.cachedStocks = new Map();
    }

    /**
     * שליפת נתוני מניה (מ-API או מזיכרון מטמון)
     */
    async getQuote(symbol) {
        const stockInstance = await this.stockApi.getStockData(symbol);
        this.cachedStocks.set(stockInstance.symbol, stockInstance);
        return stockInstance;
    }

    /**
     * שליפת מבזקי חדשות שוק
     */
    async getNews(query = 'stocks market') {
        return await this.newsApi.getEconomicNews(query);
    }

    /**
     * סנכרון מניה שנשלפה היישר לאוסף stocks ב-Firestore
     */
    async syncToFirestore(stockInstance) {
        return await FirebaseService.upsertStock({
            stockId: `stock_${stockInstance.symbol}`,
            ticker: stockInstance.symbol,
            companyName: stockInstance.companyName,
            sector: stockInstance.sector,
            lastPrice: stockInstance.currentPrice,
            isHot: stockInstance.isHot
        });
    }

    /**
     * שמירת מניה לרשימת המעקב של משתמש ב-Firestore
     */
    async trackInWatchlist(userId, stockInstance, targetPrice = null) {
        // שמירת המניה עצמה תחילה
        await this.syncToFirestore(stockInstance);
        // יצירת קשר N:M
        return await FirebaseService.addToWatchlist(userId, stockInstance.symbol, targetPrice);
    }
}

export const stockController = new StockController();
