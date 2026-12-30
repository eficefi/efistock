/**
 * api/index.js - נקודת הכניסה ב-Vercel. כל כתובת שמתחילה ב-/api מגיעה לכאן (ראו vercel.json).
 * ב-Vercel אין שרת שפועל כל הזמן, ולכן במקום טיימר מעדכנים מחיר אחד בכל טעינה של רשימת המניות.
 * נכתב בעזרת כלי AI (Claude).
 */
import { waitUntil } from '@vercel/functions';
import { HttpError } from '../server/errors.js';
import { setup } from '../server/setup.js';

let ready;

export default async function handler(req, res) {
    try {
        ready ??= setup(['TOKEN_SECRET', 'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN']);
        const { app, updater } = await ready;
        if (req.url === '/api/stocks') waitUntil(updater.updateNext());
        app(req, res);
    } catch (error) {
        ready = undefined; // הבקשה הבאה תנסה שוב
        console.error(error.message);
        res.statusCode = 503;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: error instanceof HttpError ? error.message : 'אין חיבור למסד הנתונים. נסו שוב.' }));
    }
}
