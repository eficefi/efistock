/**
 * FavoriteNewsRepository.js - טבלת favorite_news. נכתב בעזרת כלי AI (Claude).
 */
import { BaseRepository } from './BaseRepository.js';

export class FavoriteNewsRepository extends BaseRepository {
    findByUser(userId) {
        return this.all(`SELECT id, title, url, source, published_at AS publishedAt
                         FROM favorite_news WHERE user_id = ? ORDER BY id DESC`, userId);
    }

    add(userId, { title, url, source, publishedAt }) {
        return this.run(`INSERT OR IGNORE INTO favorite_news (user_id, title, url, source, published_at)
                  VALUES (?, ?, ?, ?, ?)`, userId, title, url, source, publishedAt);
    }

    /** התנאי על user_id מונע ממשתמש למחוק כתבה של משתמש אחר */
    remove(userId, id) { return this.run('DELETE FROM favorite_news WHERE id = ? AND user_id = ?', id, userId); }
}
