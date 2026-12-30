/**
 * Watchlist.js - רשימת מעקב. מדגימה הכלה (Composition): מכילה אובייקטים מסוג Stock.
 * נכתב בעזרת כלי AI (Claude).
 */
export class Watchlist {
    constructor(stocks = []) {
        this.items = stocks;
    }

    has(symbol) { return this.items.some(stock => stock.symbol === symbol); }

    addStock(stock) {
        if (!this.has(stock.symbol)) this.items.push(stock);
    }

    removeStock(symbol) {
        this.items = this.items.filter(stock => stock.symbol !== symbol);
    }

    getSectors() { return [...new Set(this.items.map(stock => stock.sector))].sort(); }
    getTotalPrice() { return this.items.reduce((total, stock) => total + (stock.currentPrice || 0), 0); }
}
