/**
 * UserRepository.js - טבלת users. נכתב בעזרת כלי AI (Claude).
 */
import { BaseRepository } from './BaseRepository.js';

const PUBLIC_FIELDS = 'id, email, display_name AS displayName, role';

export class UserRepository extends BaseRepository {
    create({ email, displayName, hash, salt }) {
        const { lastInsertRowid } = this.run(
            'INSERT INTO users (email, display_name, password_hash, password_salt) VALUES (?, ?, ?, ?)',
            email, displayName, hash, salt);
        return this.findById(lastInsertRowid);
    }

    /** בלי הסיסמה המוצפנת, ולכן מתאים לשליחה ללקוח */
    findById(id) { return this.get(`SELECT ${PUBLIC_FIELDS} FROM users WHERE id = ?`, id); }

    /** כולל הסיסמה המוצפנת; לשימוש השרת בזמן התחברות בלבד */
    findForLogin(email) {
        return this.get('SELECT id, password_hash AS hash, password_salt AS salt FROM users WHERE email = ?', email);
    }

    makeAdmin(email) { return this.run("UPDATE users SET role = 'AdminUser' WHERE email = ?", email).changes > 0; }
    count() { return this.get('SELECT COUNT(*) AS count FROM users').count; }
}
