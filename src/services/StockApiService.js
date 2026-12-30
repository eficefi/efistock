/**
 * StockApiService.js
 * ------------------
 * שירות אסינכרוני לשליפת נתוני שוק ההון באמצעות Axios.
 * ממיר את התשובות הגולמיות מה-API ישירות למופעי מחלקת ה-OOP מסוג Stock.
 */

import axios from 'axios';
import { Stock } from '../models/Stock.js';

export class StockApiService {
    constructor() {
        const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
        this.apiKey = env.VITE_STOCK_API_KEY || '';
        this.baseUrl = env.VITE_STOCK_API_BASE_URL || 'https://www.alphavantage.co/query';
    }

    /**
     * שליפת נתוני מניה בודדת בזמן אמת והמרתה למופע Stock (OOP)
     * @param {string} symbol - סימול המניה (למשל: AAPL)
     * @returns {Promise<Stock>}
     */
    async getStockData(symbol) {
        const cleanSymbol = String(symbol || '').trim().toUpperCase();
        if (!/^[A-Z][A-Z0-9.-]{0,9}$/.test(cleanSymbol)) {
            throw new Error('סימול המניה אינו תקין.');
        }
        if (!this.apiKey || /^(demo|your_|placeholder)/i.test(this.apiKey)) {
            throw new Error('שירות נתוני המניות אינו מוגדר. יש להגדיר VITE_STOCK_API_KEY.');
        }

        const response = await axios.get(this.baseUrl, {
            params: {
                function: 'GLOBAL_QUOTE',
                symbol: cleanSymbol,
                apikey: this.apiKey
            },
            timeout: 8000
        });

        const quote = response.data?.['Global Quote'];
        const currentPrice = Number(quote?.['05. price']);
        if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
            const apiMessage = response.data?.Note || response.data?.Information;
            throw new Error(apiMessage || `לא התקבל מחיר תקין עבור ${cleanSymbol}.`);
        }

        const ticker = String(quote['01. symbol'] || cleanSymbol).toUpperCase();
        const changePercent = Number.parseFloat(String(quote['10. change percent'] || '').replace('%', ''));
        return new Stock(ticker, ticker, currentPrice, 'לא זמין', false, changePercent, 'api');
    }

    async getHistoricalPrices(symbol, limit = 14) {
        const cleanSymbol = String(symbol || '').trim().toUpperCase();
        if (!/^[A-Z][A-Z0-9.-]{0,9}$/.test(cleanSymbol)) {
            throw new Error('סימול המניה אינו תקין.');
        }
        if (!this.apiKey || /^(demo|your_|placeholder)/i.test(this.apiKey)) {
            throw new Error('שירות נתוני המניות אינו מוגדר. יש להגדיר VITE_STOCK_API_KEY.');
        }

        const response = await axios.get(this.baseUrl, {
            params: {
                function: 'TIME_SERIES_DAILY',
                symbol: cleanSymbol,
                outputsize: 'compact',
                apikey: this.apiKey
            },
            timeout: 10000
        });

        const series = response.data?.['Time Series (Daily)'];
        if (!series || typeof series !== 'object') {
            const apiMessage = response.data?.Note || response.data?.Information;
            throw new Error(apiMessage || `לא התקבלו נתונים היסטוריים עבור ${cleanSymbol}.`);
        }

        const history = Object.entries(series)
            .map(([date, values]) => ({ date, close: Number(values?.['4. close']) }))
            .filter(point => Number.isFinite(point.close) && point.close > 0)
            .sort((left, right) => left.date.localeCompare(right.date))
            .slice(-limit);

        if (history.length === 0) {
            throw new Error(`לא התקבלו מחירי סגירה תקינים עבור ${cleanSymbol}.`);
        }
        return history;
    }

    /**
     * שליפת רשימת מניות חמות מובילות להצגה ראשונית בדשבורד
     */
    async getHotStocks() {
        const symbols = ['AAPL', 'NVDA', 'TSLA', 'MSFT'];
        const stockPromises = symbols.map(sym => this.getStockData(sym));
        return await Promise.all(stockPromises);
    }
}
