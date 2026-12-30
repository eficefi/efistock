/**
 * database.js - פתיחת מסד הנתונים, יצירת הטבלאות ונתוני הפתיחה.
 * אותו קוד עובד עם קובץ SQLite במחשב ועם Turso, שירות ענן שמריץ SQLite.
 * נכתב בעזרת כלי AI (Claude).
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

const STARTING_STOCKS = [
    ['NVDA', 'NVIDIA Corporation', 'Semiconductors', 143.60, 1],
    ['AAPL', 'Apple Inc.', 'Technology', 236.40, 1],
    ['TSLA', 'Tesla Inc.', 'Automotive', 219.10, 1],
    ['MSFT', 'Microsoft Corporation', 'Cloud & AI', 428.50, 1],
    ['AMZN', 'Amazon.com Inc.', 'Technology', 187.90, 0],
    ['GOOGL', 'Alphabet Inc.', 'Technology', 165.20, 0],
    ['META', 'Meta Platforms Inc.', 'Technology', 585.30, 1]
];

/** @param {{url: string, authToken?: string}} config - ראו config.js */
export async function openDatabase({ url, authToken }) {
    const isFile = url.startsWith('file:');
    if (isFile) mkdirSync(dirname(url.slice('file:'.length)), { recursive: true });
    const { createClient } = isFile ? await import('@libsql/client') : await import('@libsql/client/web');
    const db = createClient({ url, authToken });
    await db.executeMultiple(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

    const { rows } = await db.execute('SELECT COUNT(*) AS count FROM stocks');
    if (rows[0].count === 0) {
        await db.batch(STARTING_STOCKS.flatMap(([symbol, name, sector, price, isHot]) => [
            { sql: 'INSERT OR IGNORE INTO sectors (name) VALUES (?)', args: [sector] },
            {
                sql: `INSERT OR IGNORE INTO stocks (symbol, company_name, sector_id, sample_price, is_hot)
                      VALUES (?, ?, (SELECT id FROM sectors WHERE name = ?), ?, ?)`,
                args: [symbol, name, sector, price, isHot]
            }
        ]), 'write');
    }
    return db;
}
