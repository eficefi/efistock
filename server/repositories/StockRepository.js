/**
 * StockRepository.js - הטבלאות stocks, sectors ו-price_history. נכתב בעזרת כלי AI (Claude).
 */
import { BaseRepository } from './BaseRepository.js';

export class StockRepository extends BaseRepository {
    findAll() { return this.all('SELECT * FROM stock_details ORDER BY isHot DESC, symbol'); }
    findBySymbol(symbol) { return this.get('SELECT * FROM stock_details WHERE symbol = ?', symbol); }

    /** @param {number} days - כמה ימי מסחר אחרונים להחזיר, מהישן לחדש */
    getHistory(symbol, days = 30) {
        return this.all(`
            SELECT date, close FROM
                (SELECT date, close FROM price_history WHERE symbol = ? ORDER BY date DESC LIMIT ?)
            ORDER BY date`, symbol, days);
    }

    /** מניה חדשה: עדכון שלוש טבלאות בפעולה אחת */
    create({ symbol, companyName, sector, history }) {
        return this.transaction(() => {
            this.run('INSERT OR IGNORE INTO sectors (name) VALUES (?)', sector);
            this.run(`INSERT INTO stocks (symbol, company_name, sector_id)
                      VALUES (?, ?, (SELECT id FROM sectors WHERE name = ?))`, symbol, companyName, sector);
            this.insertHistory(symbol, history);
            return this.findBySymbol(symbol);
        });
    }

    saveHistory(symbol, history) { this.transaction(() => this.insertHistory(symbol, history)); }

    insertHistory(symbol, history) {
        for (const { date, close } of history) {
            this.run(`INSERT INTO price_history (symbol, date, close) VALUES (?, ?, ?)
                      ON CONFLICT (symbol, date) DO UPDATE SET close = excluded.close`, symbol, date, close);
        }
        this.markChecked(symbol);
    }

    markChecked(symbol) { this.run('UPDATE stocks SET checked_at = ? WHERE symbol = ?', Date.now(), symbol); }

    /** המניה שהכי הרבה זמן לא עודכנה, אם עבר עליה הזמן המותר */
    findStale(maxAgeMs) {
        return this.get('SELECT symbol FROM stocks WHERE checked_at < ? ORDER BY checked_at LIMIT 1', Date.now() - maxAgeMs);
    }

    setHot(symbol, isHot) {
        this.run('UPDATE stocks SET is_hot = ? WHERE symbol = ?', isHot ? 1 : 0, symbol);
        return this.findBySymbol(symbol);
    }
}
