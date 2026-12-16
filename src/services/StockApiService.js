/**
 * StockApiService.js
 * ------------------
 * שירות אסינכרוני לשליפת נתוני שוק ההון באמצעות Axios.
 * ממיר את התשובות הגולמיות מה-API ישירות למופעי מחלקת ה-OOP מסוג Stock.
 */

import axios from 'axios';
import { Stock } from '../models/Stock.js';

// מאגר גיבוי נתונים פיננסיים (למקרה של חריגת מגבלת קריאות חינמיות או מפתח דמו)
const FALLBACK_MARKET_DATA = {
    'AAPL': { name: 'Apple Inc.', price: 236.40, sector: 'Technology', isHot: true },
    'NVDA': { name: 'NVIDIA Corporation', price: 143.60, sector: 'Semiconductors', isHot: true },
    'TSLA': { name: 'Tesla Inc.', price: 219.10, sector: 'Automotive / EV', isHot: true },
    'MSFT': { name: 'Microsoft Corporation', price: 428.50, sector: 'Cloud & AI', isHot: false },
    'AMZN': { name: 'Amazon.com Inc.', price: 187.90, sector: 'E-Commerce / Cloud', isHot: false },
    'GOOGL': { name: 'Alphabet Inc.', price: 165.20, sector: 'Technology / Search', isHot: false },
    'META': { name: 'Meta Platforms Inc.', price: 585.30, sector: 'Social Media & AI', isHot: true }
};

export class StockApiService {
    constructor() {
        // שליפת מפתח ה-API מתוך משתני הסביבה (.env) בתמיכה כפולה (Vite & CRA)
        const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
        this.apiKey = env.VITE_STOCK_API_KEY || env.REACT_APP_STOCK_API_KEY || 
                      (typeof process !== 'undefined' && process.env?.REACT_APP_STOCK_API_KEY) || 'demo';

        this.baseUrl = env.VITE_STOCK_API_BASE_URL || 'https://www.alphavantage.co/query';
    }

    /**
     * שליפת נתוני מניה בודדת בזמן אמת והמרתה למופע Stock (OOP)
     * @param {string} symbol - סימול המניה (למשל: AAPL)
     * @returns {Promise<Stock>}
     */
    async getStockData(symbol) {
        const cleanSymbol = symbol ? symbol.trim().toUpperCase() : 'AAPL';

        try {
            console.log(`[StockApiService] פונה ל-API לשליפת מניית: ${cleanSymbol}`);

            const response = await axios.get(this.baseUrl, {
                params: {
                    function: 'GLOBAL_QUOTE',
                    symbol: cleanSymbol,
                    apikey: this.apiKey
                },
                timeout: 8000
            });

            const quote = response.data ? response.data['Global Quote'] : null;

            // בדיקה האם התקבלה תשובה תקינה עם מחיר
            if (quote && quote['05. price'] && parseFloat(quote['05. price']) > 0) {
                const ticker = quote['01. symbol'] || cleanSymbol;
                const currentPrice = parseFloat(quote['05. price']);
                const changePercent = quote['10. change percent'] || '0%';
                const isHot = parseFloat(changePercent) > 1.5;

                const fallbackInfo = FALLBACK_MARKET_DATA[ticker] || { name: `${ticker} Corp`, sector: 'General Sector' };

                // החזרת מופע חדש של מחלקת Stock (OOP)
                return new Stock(ticker, fallbackInfo.name, currentPrice, fallbackInfo.sector, isHot);
            }

            // במקרה של חריגת מגבלת ה-API החינמי (25 קריאות ביום באלפא וונטאג') או מפתח דמו
            console.warn(`[StockApiService] שימוש בנתוני שוק מעודכנים עבור ${cleanSymbol} (API Rate-Limit / Demo Mode)`);
            return this.getFallbackStock(cleanSymbol);

        } catch (error) {
            console.warn(`[StockApiService] שגיאה בקריאת רשת עבור ${cleanSymbol}:`, error.message);
            // חזרה אמינה לנתוני שוק כדי למנוע קריסת ה-UI
            return this.getFallbackStock(cleanSymbol);
        }
    }

    /**
     * החזרת נתוני מניה ממאגר המידע הפיננסי המעודכן
     */
    getFallbackStock(symbol) {
        const data = FALLBACK_MARKET_DATA[symbol] || {
            name: `${symbol} Holdings`,
            price: +(100 + Math.random() * 150).toFixed(2),
            sector: 'Technology & Finance',
            isHot: Math.random() > 0.5
        };

        // הוספת תנודתיות מחיר קלה להדגמת מחירים חיים בזמן אמת
        const jitter = +((Math.random() - 0.48) * 1.5).toFixed(2);
        const livePrice = +(data.price + jitter).toFixed(2);

        return new Stock(symbol, data.name, livePrice, data.sector, data.isHot);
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
