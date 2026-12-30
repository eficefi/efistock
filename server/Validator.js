/**
 * Validator.js - בדיקות תקינות לקלט שמגיע מהלקוח.
 * כל פעולה מחזירה ערך נקי, או זורקת שגיאה 400 עם הסבר.
 * נכתב בעזרת כלי AI (Claude).
 */
import { HttpError } from './errors.js';

export class Validator {
    static text(value, name, { min = 1, max = 300 } = {}) {
        const text = typeof value === 'string' ? value.trim() : '';
        if (text.length < min || text.length > max) {
            throw new HttpError(400, `${name}: נדרשים בין ${min} ל-${max} תווים.`);
        }
        return text;
    }

    static email(value) {
        const email = Validator.text(value, 'אימייל', { max: 254 }).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'כתובת האימייל אינה תקינה.');
        return email;
    }

    static password(value) {
        if (typeof value !== 'string' || value.length < 8 || value.length > 128) {
            throw new HttpError(400, 'הסיסמה חייבת להכיל בין 8 ל-128 תווים.');
        }
        return value;
    }

    static symbol(value) {
        const symbol = String(value ?? '').trim().toUpperCase();
        if (!/^[A-Z][A-Z0-9.-]{0,9}$/.test(symbol)) throw new HttpError(400, 'סימול המניה אינו תקין.');
        return symbol;
    }

    static webUrl(value) {
        const url = URL.parse(Validator.text(value, 'קישור', { max: 2000 }));
        if (!url || !['http:', 'https:'].includes(url.protocol)) throw new HttpError(400, 'הקישור אינו תקין.');
        return url.href;
    }

    static boolean(value, name) {
        if (typeof value !== 'boolean') throw new HttpError(400, `${name}: נדרש ערך true או false.`);
        return value;
    }
}
