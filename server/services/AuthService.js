/**
 * AuthService.js - הצפנת סיסמאות ואסימוני התחברות.
 * השרת לא שומר מי מחובר (Stateless): כל בקשה נושאת אסימון חתום.
 * נכתב בעזרת כלי AI (Claude).
 */
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { HttpError } from '../errors.js';

const scryptAsync = promisify(scrypt);
const TOKEN_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

export class AuthService {
    constructor(users, secret) {
        this.users = users;
        this.secret = secret;
    }

    /** salt אקראי לכל משתמש, כך שסיסמאות זהות נשמרות באופן שונה */
    async hashPassword(password, salt = randomBytes(16).toString('hex')) {
        const hash = (await scryptAsync(password, salt, 64)).toString('hex');
        return { hash, salt };
    }

    async signUp({ email, password, displayName }) {
        const credentials = await this.hashPassword(password);
        if (await this.users.findForLogin(email)) throw new HttpError(409, 'האימייל כבר רשום במערכת.');
        return this.createSession(await this.users.create({ email, displayName, ...credentials }));
    }

    async signIn({ email, password }) {
        const account = await this.users.findForLogin(email);
        // מחשבים גם כשאין משתמש כזה, כדי שזמן התשובה לא יגלה אילו אימיילים רשומים
        const { hash } = await this.hashPassword(password, account?.salt ?? 'no-such-user');
        if (!account || !timingSafeEqual(Buffer.from(hash), Buffer.from(account.hash))) {
            throw new HttpError(401, 'האימייל או הסיסמה שגויים.');
        }
        return this.createSession(await this.users.findById(account.id));
    }

    /** כניסה עם פרטים ש-GoogleAuth כבר אימת. בכניסה הראשונה נפתח חשבון */
    async signInWithGoogle({ uid, email, displayName }) {
        const existing = await this.users.findByGoogle(uid);
        if (existing) return this.createSession(existing);
        // סיסמה אקראית שאיש לא יודע, כך שלחשבון הזה אפשר להיכנס רק עם Google
        const credentials = await this.hashPassword(randomBytes(32).toString('hex'));
        // לא מחברים לחשבון סיסמה קיים: ייתכן שמישהו אחר פתח אותו עם האימייל הזה
        if (await this.users.findForLogin(email)) throw new HttpError(409, 'האימייל כבר רשום עם סיסמה. התחברו עם האימייל והסיסמה.');
        return this.createSession(await this.users.createFromGoogle(uid, { email, displayName, ...credentials }));
    }

    createSession(user) {
        const payload = Buffer.from(JSON.stringify({ id: user.id, expires: Date.now() + TOKEN_LIFETIME_MS })).toString('base64url');
        return { user, token: `${payload}.${this.sign(payload)}` };
    }

    sign(payload) { return createHmac('sha256', this.secret).update(payload).digest('base64url'); }

    /** מחזיר את המשתמש ששייך לאסימון, או null אם האסימון מזויף או פג */
    async verify(token) {
        const [payload = '', signature = ''] = String(token ?? '').split('.');
        const given = Buffer.from(signature);
        const expected = Buffer.from(this.sign(payload));
        if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
        const { id, expires } = JSON.parse(Buffer.from(payload, 'base64url').toString());
        return expires > Date.now() ? this.users.findById(id) : null;
    }
}
