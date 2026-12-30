/**
 * PriceUpdater.js - טיימר שמעדכן מחירים ברקע.
 * כל מניה מתעדכנת פעם ביום, כדי לא לחרוג מ-25 בקשות ביום במסלול החינמי.
 * נכתב בעזרת כלי AI (Claude).
 */
const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 60 * 60 * 1000;
const CHECK_EVERY_MS = 20_000;

export class PriceUpdater {
    constructor(stocks, stockApi) {
        this.stocks = stocks;
        this.stockApi = stockApi;
    }

    start() {
        if (!this.stockApi.apiKey) return;
        this.updateNext();
        this.timer = setInterval(() => this.updateNext(), CHECK_EVERY_MS);
    }

    stop() { clearInterval(this.timer); }

    async updateNext() {
        if (!this.stockApi.apiKey) return;
        try {
            const stale = await this.stocks.findStale(DAY_MS);
            if (!stale) return;
            // מסמנים לפני הבקשה: אם היא תיכשל ננסה שוב רק בעוד שעה, כדי לא לבזבז את המכסה
            await this.stocks.markChecked(stale.symbol, Date.now() - DAY_MS + RETRY_MS);
            await this.stocks.saveHistory(stale.symbol, await this.stockApi.getHistory(stale.symbol));
        } catch (error) {
            console.warn(`עדכון מחיר נכשל: ${error.message}`);
        }
    }
}
