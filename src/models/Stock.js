/**
 * Stock.js
 * מחלקת מניה המייצגת אובייקט מניה בודד במערכת עם הנתונים הפיננסיים שלה.
 */
export class Stock {
    constructor(symbol, companyName, currentPrice, sector, isHot = false) {
        this.symbol = symbol;
        this.companyName = companyName;
        this.currentPrice = Number(currentPrice);
        this.sector = sector;
        this.isHot = Boolean(isHot);
    }

    getSummary() {
        return `${this.companyName} (${this.symbol}) - $${this.currentPrice} [Sector: ${this.sector}]`;
    }
}
