/**
 * Stock.js - מניה אחת, כפי שהיא מגיעה מהשרת.
 * נכתב בעזרת כלי AI (Claude).
 */
export class Stock {
    constructor({ symbol, companyName, sector, currentPrice, changePercent, priceSource, isHot }) {
        this.symbol = symbol;
        this.companyName = companyName;
        this.sector = sector;
        this.currentPrice = currentPrice;
        this.changePercent = changePercent ?? null;
        this.priceSource = priceSource; // 'api' או 'sample'
        this.isHot = Boolean(isHot);
    }

    matches(query, sector) {
        const text = `${this.symbol} ${this.companyName}`.toLowerCase();
        return text.includes(query.trim().toLowerCase()) && (!sector || this.sector === sector);
    }
}
