/**
 * PriceUpdater.js - טיימר שמעדכן מחירים ברקע.
 * כל מניה מתעדכנת פעם ביום, כדי לא לחרוג מ-25 בקשות ביום במסלול החינמי.
 * נכתב בעזרת כלי AI (Claude).
 */
const DAY_MS = 24 * 60 * 60 * 1000;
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
        const stale = this.stocks.findStale(DAY_MS);
        if (!stale) return;
        // מסמנים לפני הבקשה, כך שגם כישלון לא יגרום לניסיונות חוזרים שיבזבזו את המכסה
        this.stocks.markChecked(stale.symbol);
        try {
            this.stocks.saveHistory(stale.symbol, await this.stockApi.getHistory(stale.symbol));
        } catch (error) {
            console.warn(`עדכון ${stale.symbol} נכשל: ${error.message}`);
        }
    }
}
