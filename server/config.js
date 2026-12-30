/**
 * config.js - כתובת מסד הנתונים: בענן (Turso) אם הוגדרה, ואחרת קובץ במחשב.
 * נכתב בעזרת כלי AI (Claude).
 */
export const DATABASE = process.env.TURSO_DATABASE_URL
    ? { url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN }
    : { url: `file:${process.env.DB_PATH || 'server/data/efistock.db'}` };
