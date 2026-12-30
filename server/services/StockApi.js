/**
 * StockApi.js - מחירי מניות מ-Alpha Vantage. נכתב בעזרת כלי AI (Claude).
 */
import { setTimeout as wait } from 'node:timers/promises';
import { ExternalApi } from './ExternalApi.js';
import { HttpError } from '../errors.js';

export class StockApi extends ExternalApi {
    constructor(apiKey) { super('שירות המניות', apiKey); }

    query(params) {
        return this.request(`https://www.alphavantage.co/query?${new URLSearchParams({ ...params, apikey: this.apiKey })}`);
    }

    /** מחירי סגירה יומיים, עד 100 ימי מסחר */
    async getHistory(symbol) {
        const data = await this.query({ function: 'TIME_SERIES_DAILY', symbol, outputsize: 'compact' });
        if (data['Error Message']) throw new HttpError(404, `לא נמצאה מניה בשם ${symbol}.`);
        const series = data['Time Series (Daily)'];
        if (!series) {
            // כך השירות מודיע שנגמרו הבקשות. לא רושמים את ההודעה, כי היא עלולה לכלול את המפתח
            console.warn('Alpha Vantage: לא התקבלו מחירים, כנראה נגמרה מכסת הבקשות');
            throw new HttpError(503, 'נגמרה מכסת הבקשות היומית למחירי מניות. נסו שוב מחר.');
        }
        return Object.entries(series)
            .map(([date, values]) => ({ date, close: Number(values['4. close']) }))
            .filter(point => point.close > 0);
    }

    /** מניה שעוד לא קיימת במערכת. השירות החינמי לא מספק סקטור, ולכן הוא Other */
    async getNewStock(symbol) {
        const history = await this.getHistory(symbol);
        await wait(1500); // המסלול החינמי מאפשר בקשה אחת בשנייה
        const { bestMatches = [] } = await this.query({ function: 'SYMBOL_SEARCH', keywords: symbol }).catch(() => ({}));
        const match = bestMatches.find(result => result['1. symbol'] === symbol);
        return { symbol, history, companyName: match?.['2. name'] || symbol, sector: 'Other' };
    }
}
