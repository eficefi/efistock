/**
 * index.js - הפעלת השרת.
 * npm run dev: פיתוח, עם רענון אוטומטי.  npm start: הגרסה הבנויה מתיקיית dist.
 * נכתב בעזרת כלי AI (Claude).
 */
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { DB_PATH } from './config.js';
import { openDatabase } from './database.js';
import { StockApi } from './services/StockApi.js';
import { NewsApi } from './services/NewsApi.js';
import { AiApi } from './services/AiApi.js';
import { GoogleAuth } from './services/GoogleAuth.js';
import { PriceUpdater } from './services/PriceUpdater.js';

const { TOKEN_SECRET, STOCK_API_KEY, NEWS_API_KEY, AI_API_KEY, AI_MODEL = 'gemini-3.5-flash-lite', PORT = 3000 } = process.env;
if (!TOKEN_SECRET) {
    console.error('חסר TOKEN_SECRET בקובץ .env. ראו .env.example.');
    process.exit(1);
}

const stockApi = new StockApi(STOCK_API_KEY);
const { app, stocks } = createApp({
    db: openDatabase(DB_PATH),
    tokenSecret: TOKEN_SECRET,
    stockApi,
    newsApi: new NewsApi(NEWS_API_KEY),
    aiApi: new AiApi(AI_API_KEY, AI_MODEL),
    googleAuth: new GoogleAuth(process.env.VITE_FIREBASE_PROJECT_ID)
});
const server = createServer(app);

if (process.argv.includes('--dev')) {
    const { createServer: createVite } = await import('vite');
    const vite = await createVite({ server: { middlewareMode: true, ws: { server } } });
    app.use(vite.middlewares);
} else {
    app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))));
}

server.listen(PORT, () => {
    console.log(`EfiStock פועל בכתובת http://localhost:${PORT}`);
    new PriceUpdater(stocks, stockApi).start();
});
