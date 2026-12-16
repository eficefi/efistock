/**
 * Watchlist.js
 * מחלקת מעקב מניות – מממשת את עקרון ההכלה (Composition).
 * מכילה בתוכה אוסף (Array) של אובייקטים מסוג Stock ומבצעת עליהם פעולות וחישובים אלגוריתמיים.
 */
export class Watchlist {
    constructor(watchlistId, ownerId) {
        this.watchlistId = watchlistId;
        this.ownerId = ownerId;
        this.items = []; // מערך המכיל אובייקטים מסוג Stock (הכלה!)
    }

    addStock(stock) {
        // בדיקה האם המניה כבר קיימת ברשימה
        const exists = this.items.some(s => s.symbol === stock.symbol);
        if (!exists) {
            this.items.push(stock);
        }
    }

    removeStock(symbol) {
        this.items = this.items.filter(s => s.symbol !== symbol);
    }

    getTotalPortfolioValue() {
        // חישוב אלגוריתמי של שווי כל המניות ברשימה
        return this.items.reduce((total, stock) => total + (stock.currentPrice || 0), 0);
    }
}
