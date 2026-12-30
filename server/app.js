/**
 * app.js - שירות הרשת (REST API) של EfiStock.
 * שלוש רמות הרשאה: אורח, משתמש רשום (requireUser) ומנהל (requireAdmin).
 * נכתב בעזרת כלי AI (Claude).
 */
import express from 'express';
import { HttpError } from './errors.js';
import { Validator } from './Validator.js';
import { UserRepository } from './repositories/UserRepository.js';
import { StockRepository } from './repositories/StockRepository.js';
import { WatchlistRepository } from './repositories/WatchlistRepository.js';
import { FavoriteNewsRepository } from './repositories/FavoriteNewsRepository.js';
import { AnalysisRepository } from './repositories/AnalysisRepository.js';
import { AuthService } from './services/AuthService.js';

export function createApp({ db, tokenSecret, stockApi, newsApi, aiApi, googleAuth }) {
    const users = new UserRepository(db);
    const stocks = new StockRepository(db);
    const watchlists = new WatchlistRepository(db);
    const favorites = new FavoriteNewsRepository(db);
    const analyses = new AnalysisRepository(db);
    const auth = new AuthService(users, tokenSecret);

    const app = express();
    const api = express.Router();
    app.disable('x-powered-by');
    app.use('/api', api);

    api.use(express.json({ limit: '20kb' }));
    api.use((req, res, next) => {
        req.user = auth.verify(req.get('Authorization')?.replace(/^Bearer /, ''));
        next();
    });

    const requireUser = (req, res, next) => next(req.user ? undefined : new HttpError(401, 'צריך להתחבר כדי לבצע את הפעולה.'));
    const requireAdmin = (req, res, next) => next(req.user?.role === 'AdminUser' ? undefined : new HttpError(403, 'הפעולה מותרת למנהל בלבד.'));

    const findStock = value => {
        const symbol = Validator.symbol(value);
        const stock = stocks.findBySymbol(symbol);
        if (!stock) throw new HttpError(404, `המניה ${symbol} לא נמצאה.`);
        return stock;
    };

    // ---------- משתמשים ----------
    api.post('/auth/signup', async (req, res) => {
        const details = {
            displayName: Validator.text(req.body?.displayName, 'שם מלא', { min: 2, max: 60 }),
            email: Validator.email(req.body?.email),
            password: Validator.password(req.body?.password)
        };
        res.status(201).json(await auth.signUp(details));
    });

    api.post('/auth/login', async (req, res) => {
        res.json(await auth.signIn({
            email: Validator.email(req.body?.email),
            password: Validator.text(req.body?.password, 'סיסמה', { max: 128 })
        }));
    });

    api.post('/auth/google', async (req, res) => {
        res.json(await auth.signInWithGoogle(await googleAuth.verify(req.body?.idToken)));
    });

    api.get('/auth/me', requireUser, (req, res) => res.json(req.user));

    // ---------- מניות ----------
    api.get('/stocks', (req, res) => res.json(stocks.findAll()));

    api.get('/stocks/:symbol', (req, res) => {
        const stock = findStock(req.params.symbol);
        res.json({
            stock,
            history: stocks.getHistory(stock.symbol),
            analysis: req.user ? analyses.findLatest(req.user.id, stock.symbol) : null
        });
    });

    api.patch('/stocks/:symbol', requireAdmin, (req, res) => {
        const stock = findStock(req.params.symbol);
        res.json(stocks.setHot(stock.symbol, Validator.boolean(req.body?.isHot, 'isHot')));
    });

    api.post('/stocks/:symbol/analysis', requireUser, async (req, res) => {
        const stock = findStock(req.params.symbol);
        const result = await aiApi.analyze(stock, stocks.getHistory(stock.symbol));
        res.status(201).json(analyses.save(req.user.id, stock.symbol, result));
    });

    // ---------- רשימת מעקב ----------
    api.get('/watchlist', requireUser, (req, res) => {
        res.json(watchlists.findByUser(req.user.id, req.query.sector ? String(req.query.sector) : null));
    });

    api.post('/watchlist', requireUser, async (req, res) => {
        const symbol = Validator.symbol(req.body?.symbol);
        if (!stocks.findBySymbol(symbol)) {
            const newStock = await stockApi.getNewStock(symbol);
            // ייתכן שמשתמש אחר הוסיף את המניה בזמן שחיכינו לשירות החיצוני
            if (!stocks.findBySymbol(symbol)) stocks.create(newStock);
        }
        watchlists.add(req.user.id, symbol);
        res.status(201).json(stocks.findBySymbol(symbol));
    });

    api.delete('/watchlist/:symbol', requireUser, (req, res) => {
        watchlists.remove(req.user.id, Validator.symbol(req.params.symbol));
        res.status(204).end();
    });

    // ---------- חדשות ----------
    api.get('/news', async (req, res) => res.json(await newsApi.getLatest()));
    api.get('/favorites', requireUser, (req, res) => res.json(favorites.findByUser(req.user.id)));

    api.post('/favorites', requireUser, (req, res) => {
        favorites.add(req.user.id, {
            title: Validator.text(req.body?.title, 'כותרת', { max: 500 }),
            url: Validator.webUrl(req.body?.url),
            source: Validator.text(req.body?.source, 'מקור', { max: 100 }),
            publishedAt: req.body?.publishedAt ? Validator.text(req.body.publishedAt, 'תאריך', { max: 40 }) : null
        });
        res.status(201).json(favorites.findByUser(req.user.id));
    });

    api.delete('/favorites/:id', requireUser, (req, res) => {
        favorites.remove(req.user.id, Number(req.params.id) || 0);
        res.status(204).end();
    });

    // ---------- ניהול ----------
    api.get('/admin/stats', requireAdmin, (req, res) => {
        res.json({ userCount: users.count(), popularStocks: watchlists.findPopular() });
    });

    api.use(() => { throw new HttpError(404, 'הכתובת לא קיימת.'); });

    // שגיאה צפויה מחזירה הסבר; שגיאה לא צפויה נרשמת בשרת בלי לחשוף פרטים
    api.use((error, req, res, next) => {
        const status = error.status ?? 500;
        if (status === 500) console.error(error);
        res.status(status).json({ error: error instanceof HttpError ? error.message : 'משהו השתבש. נסו שוב.' });
    });

    return { app, stocks };
}
