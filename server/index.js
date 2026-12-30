/**
 * index.js - הפעלת השרת.
 * npm run dev: פיתוח, עם רענון אוטומטי.  npm start: הגרסה הבנויה מתיקיית dist.
 * נכתב בעזרת כלי AI (Claude).
 */
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { setup } from './setup.js';

const { PORT = 3000 } = process.env;
const { app, updater } = await setup(['TOKEN_SECRET']).catch(error => {
    console.error(error.message);
    process.exit(1);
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
    updater.start();
});
