/**
 * UserRepository.js - הטבלאות users ו-google_accounts. נכתב בעזרת כלי AI (Claude).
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

    findByGoogle(uid) {
        const account = this.get('SELECT user_id AS id FROM google_accounts WHERE firebase_uid = ?', uid);
        return account && this.findById(account.id);
    }

    /** משתמש חדש שנכנס עם Google: עדכון שתי טבלאות יחד */
    createFromGoogle(uid, details) {
        return this.transaction(() => {
            const user = this.create(details);
            this.run('INSERT INTO google_accounts (firebase_uid, user_id) VALUES (?, ?)', uid, user.id);
            return user;
        });
    }

    makeAdmin(email) { return this.run("UPDATE users SET role = 'AdminUser' WHERE email = ?", email).changes > 0; }
    count() { return this.get('SELECT COUNT(*) AS count FROM users').count; }
}
