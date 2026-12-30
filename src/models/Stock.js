/**
 * Stock.js
 * מחלקת מניה המייצגת אובייקט מניה בודד במערכת עם הנתונים הפיננסיים שלה.
 */
export class Stock {
    constructor(symbol, companyName, currentPrice, sector, isHot = false, changePercent = null, priceSource = 'sample') {
        this.symbol = symbol;
        this.companyName = companyName;
        this.currentPrice = Number(currentPrice);
        this.sector = sector;
        this.isHot = Boolean(isHot);
        this.changePercent = changePercent === null || changePercent === undefined || changePercent === ''
            ? null
            : Number.isFinite(Number(changePercent)) ? Number(changePercent) : null;
        this.priceSource = priceSource;
    }

    getSummary() {
        return `${this.companyName} (${this.symbol}) - $${this.currentPrice} [Sector: ${this.sector}]`;
    }
}
