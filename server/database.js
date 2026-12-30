/**
 * database.js - פתיחת מסד הנתונים, יצירת הטבלאות ונתוני הפתיחה.
 * נכתב בעזרת כלי AI (Claude).
 */
import { DatabaseSync } from 'node:sqlite';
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

/** @param {string} path - נתיב הקובץ, או ':memory:' למסד זמני בבדיקות */
export function openDatabase(path) {
    if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
    const db = new DatabaseSync(path);
    db.exec('PRAGMA foreign_keys = ON');
    db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

    if (db.prepare('SELECT COUNT(*) AS count FROM stocks').get().count === 0) {
        const addSector = db.prepare('INSERT OR IGNORE INTO sectors (name) VALUES (?)');
        const addStock = db.prepare(`
            INSERT INTO stocks (symbol, company_name, sector_id, sample_price, is_hot)
            VALUES (?, ?, (SELECT id FROM sectors WHERE name = ?), ?, ?)`);
        for (const [symbol, name, sector, price, isHot] of STARTING_STOCKS) {
            addSector.run(sector);
            addStock.run(symbol, name, sector, price, isHot);
        }
    }
    return db;
}
