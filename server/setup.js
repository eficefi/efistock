/**
 * setup.js - מחבר את כל חלקי השרת. משמש גם את המחשב (index.js) וגם את Vercel (api/index.js).
 * נכתב בעזרת כלי AI (Claude).
 */
import { createApp } from './app.js';
import { DATABASE } from './config.js';
import { openDatabase } from './database.js';
import { HttpError } from './errors.js';
import { AiApi } from './services/AiApi.js';
import { GoogleAuth } from './services/GoogleAuth.js';
import { NewsApi } from './services/NewsApi.js';
import { PriceUpdater } from './services/PriceUpdater.js';
import { StockApi } from './services/StockApi.js';

/** @param {string[]} required - משתני סביבה שבלעדיהם אי אפשר להפעיל */
export async function setup(required) {
    const env = process.env;
    const missing = required.filter(name => !env[name]);
    if (missing.length) throw new HttpError(503, `השרת לא מוגדר. חסרים משתני סביבה: ${missing.join(', ')}`);

    const stockApi = new StockApi(env.STOCK_API_KEY);
    const { app, stocks } = createApp({
        db: await openDatabase(DATABASE),
        tokenSecret: env.TOKEN_SECRET,
        stockApi,
        newsApi: new NewsApi(env.NEWS_API_KEY),
        aiApi: new AiApi(env.AI_API_KEY, env.AI_MODEL || 'gemini-3.5-flash-lite'),
        googleAuth: new GoogleAuth(env.VITE_FIREBASE_PROJECT_ID)
    });
    return { app, updater: new PriceUpdater(stocks, stockApi) };
}
