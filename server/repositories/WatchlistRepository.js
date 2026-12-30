/**
 * WatchlistRepository.js - הטבלה המקשרת watchlists. נכתב בעזרת כלי AI (Claude).
 */
import { BaseRepository } from './BaseRepository.js';

export class WatchlistRepository extends BaseRepository {
    /** @param {string|null} sector - סינון לפי סקטור, או null לכל המניות */
    findByUser(userId, sector = null) {
        return this.all(`
            SELECT stock_details.*
            FROM watchlists
            JOIN stock_details ON stock_details.symbol = watchlists.symbol
            WHERE watchlists.user_id = ? AND (? IS NULL OR stock_details.sector = ?)
            ORDER BY watchlists.added_at, stock_details.symbol`, userId, sector, sector);
    }

    add(userId, symbol) { return this.run('INSERT OR IGNORE INTO watchlists (user_id, symbol) VALUES (?, ?)', userId, symbol); }
    remove(userId, symbol) { return this.run('DELETE FROM watchlists WHERE user_id = ? AND symbol = ?', userId, symbol); }
    findPopular(limit = 5) { return this.all('SELECT * FROM popular_stocks LIMIT ?', limit); }
}
