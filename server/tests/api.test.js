/**
 * api.test.js - בדיקות אוטומטיות לשרת, על מסד זמני:  npm test
 * נכתב בעזרת כלי AI (Claude).
 */
import assert from 'node:assert/strict';
import { createSign, generateKeyPairSync } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { createApp } from '../app.js';
import { openDatabase } from '../database.js';
import { StockRepository } from '../repositories/StockRepository.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { AiApi } from '../services/AiApi.js';
import { GoogleAuth } from '../services/GoogleAuth.js';

const ANALYSIS = { summary: 'סיכום', sentiment: 'neutral', riskLevel: 3, opportunities: ['א', 'ב'], risks: ['ג'] };
const db = await openDatabase({ url: `file:${join(mkdtempSync(join(tmpdir(), 'efistock-')), 'test.db')}` });
let server, baseUrl;

// מפתחות זמניים במקום המפתחות של Google, כדי לבדוק את אימות החתימה בלי אינטרנט
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const googleAuth = new GoogleAuth('demo');
googleAuth.request = async () => ({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1' }] });

function googleToken(changes = {}, key = privateKey) {
    const claims = {
        aud: 'demo', iss: 'https://securetoken.google.com/demo', exp: Date.now() / 1000 + 600, sub: 'g1',
        email: 'gal@example.com', email_verified: true, name: 'Gal', firebase: { sign_in_provider: 'google.com' }, ...changes
    };
    const content = [{ alg: 'RS256', kid: 'k1' }, claims].map(part => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.');
    return `${content}.${createSign('RSA-SHA256').update(content).sign(key, 'base64url')}`;
}

before(async () => {
    const { app } = createApp({
        db,
        tokenSecret: 'test-secret',
        stockApi: {
            getNewStock: async symbol => ({
                symbol, companyName: 'IBM', sector: 'Technology',
                history: [{ date: '2026-01-01', close: 100 }, { date: '2026-01-02', close: 110 }]
            })
        },
        newsApi: { getLatest: async () => [] },
        aiApi: { analyze: async () => ANALYSIS },
        googleAuth
    });
    server = app.listen(0);
    await new Promise(resolve => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

async function call(method, path, { body, token } = {}) {
    const response = await fetch(baseUrl + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: body && JSON.stringify(body)
    });
    const text = await response.text();
    return { status: response.status, data: text ? JSON.parse(text) : null };
}

const signUp = async name =>
    (await call('POST', '/auth/signup', { body: { displayName: name, email: `${name}@example.com`, password: 'password1' } })).data;

test('הרשמה והתחברות; הסיסמה לא נשמרת ולא נשלחת', async () => {
    const { user } = await signUp('dana');
    assert.equal(user.role, 'RegisteredUser');
    assert.equal(user.hash, undefined);
    assert.ok(!JSON.stringify((await db.execute('SELECT * FROM users')).rows).includes('password1'));

    const login = password => call('POST', '/auth/login', { body: { email: 'DANA@example.com', password } });
    assert.equal((await login('password1')).status, 200);
    assert.equal((await login('wrong-one')).status, 401);
    const again = await call('POST', '/auth/signup', { body: { displayName: 'dana', email: 'dana@example.com', password: 'password1' } });
    assert.equal(again.status, 409);
});

test('קלט לא תקין נדחה', async () => {
    const attempt = body => call('POST', '/auth/signup', { body }).then(result => result.status);
    assert.equal(await attempt({ displayName: 'x', email: 'a@b.co', password: 'password1' }), 400);
    assert.equal(await attempt({ displayName: 'name', email: 'bad', password: 'password1' }), 400);
    assert.equal(await attempt({ displayName: 'name', email: 'a@b.co', password: 'short' }), 400);
    assert.equal(await attempt(undefined), 400);
});

test('הרשאות: אורח, משתמש ומנהל', async () => {
    const { user, token } = await signUp('avi');
    const setHot = options => call('PATCH', '/stocks/AMZN', { body: { isHot: true }, ...options }).then(result => result.status);
    assert.equal((await call('GET', '/watchlist')).status, 401);
    assert.equal(await setHot(), 403);
    assert.equal(await setHot({ token }), 403);
    assert.equal((await call('GET', '/watchlist', { token: `${token}x` })).status, 401);

    await new UserRepository(db).makeAdmin(user.email);
    assert.equal(await setHot({ token }), 200);
    assert.equal((await call('GET', '/admin/stats', { token })).status, 200);
});

test('רשימת מעקב: הוספה, סינון, פופולריות ומחיקה', async () => {
    const { token } = await signUp('noa');
    await call('POST', '/watchlist', { token, body: { symbol: 'tsla' } });
    await call('POST', '/watchlist', { token, body: { symbol: 'TSLA' } });
    const added = await call('POST', '/watchlist', { token, body: { symbol: 'IBM' } });
    assert.equal(added.data.currentPrice, 110);
    assert.equal(Math.round(added.data.changePercent), 10);
    assert.equal(added.data.priceSource, 'api');

    const symbols = async query => (await call('GET', `/watchlist${query}`, { token })).data.map(stock => stock.symbol).sort();
    assert.deepEqual(await symbols(''), ['IBM', 'TSLA']);
    assert.deepEqual(await symbols('?sector=Automotive'), ['TSLA']);
    assert.deepEqual(await symbols(`?sector=${encodeURIComponent("' OR 1=1 --")}`), []);
    assert.equal((await db.execute("SELECT followers FROM popular_stocks WHERE symbol = 'TSLA'")).rows[0].followers, 1);

    assert.equal((await call('DELETE', '/watchlist/TSLA', { token })).status, 204);
    assert.deepEqual(await symbols(''), ['IBM']);
});

test('ניתוח AI נשמר בשתי טבלאות ונטען בחזרה', async () => {
    const { token } = await signUp('gil');
    assert.equal((await call('POST', '/stocks/AAPL/analysis')).status, 401);
    assert.equal((await call('POST', '/stocks/AAPL/analysis', { token })).status, 201);
    const { analysis } = (await call('GET', '/stocks/AAPL', { token })).data;
    assert.deepEqual(analysis.opportunities, ANALYSIS.opportunities);
    assert.deepEqual(analysis.risks, ANALYSIS.risks);
    assert.equal((await call('GET', '/stocks/AAPL')).data.analysis, null);
});

test('תשובת AI לא תקינה נדחית', () => {
    assert.deepEqual(AiApi.parse(JSON.stringify(ANALYSIS)), ANALYSIS);
    assert.throws(() => AiApi.parse('not json'));
    assert.throws(() => AiApi.parse(JSON.stringify({ ...ANALYSIS, riskLevel: 9 })));
});

test('כתבות שמורות: משתמש לא יכול למחוק כתבה של אחר', async () => {
    const [owner, other] = [await signUp('ron'), await signUp('maya')];
    const article = { title: 'News', url: 'https://example.com/a', source: 'Site' };
    const { data } = await call('POST', '/favorites', { token: owner.token, body: article });
    const count = async () => (await call('GET', '/favorites', { token: owner.token })).data.length;

    await call('DELETE', `/favorites/${data[0].id}`, { token: other.token });
    assert.equal(await count(), 1);
    await call('DELETE', `/favorites/${data[0].id}`, { token: owner.token });
    assert.equal(await count(), 0);
    const bad = await call('POST', '/favorites', { token: owner.token, body: { ...article, url: 'javascript:alert(1)' } });
    assert.equal(bad.status, 400);
});

test('מפתחות זרים נאכפים', async () => {
    await assert.rejects(db.execute("INSERT INTO watchlists (user_id, symbol) VALUES (9999, 'AAPL')"), /FOREIGN KEY/);
});

test('התחברות עם Google: חשבון נפתח פעם אחת, ואסימון מזויף נדחה', async () => {
    const enter = async idToken => call('POST', '/auth/google', { body: { idToken } });
    const first = await enter(googleToken());
    assert.equal(first.status, 200);
    assert.equal(first.data.user.role, 'RegisteredUser');
    assert.equal((await enter(googleToken())).data.user.id, first.data.user.id);

    const otherKey = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
    const forged = [undefined, 'a.b.c', googleToken({}, otherKey), googleToken({ aud: 'other' }), googleToken({ exp: 1 }),
        googleToken({ email_verified: false }), googleToken({ firebase: { sign_in_provider: 'password' } })];
    for (const token of forged) assert.equal((await enter(token)).status, 401);

    await signUp('noa');
    assert.equal((await enter(googleToken({ sub: 'g2', email: 'noa@example.com' }))).status, 409);
});

test('טרנזקציה: אם פעולה אחת נכשלת, אף אחת לא נשמרת', async () => {
    const stocks = new StockRepository(db);
    const badHistory = [{ date: '2026-01-01', close: 5 }, { date: '2026-01-02', close: -1 }];
    await assert.rejects(stocks.create({ symbol: 'BAD', companyName: 'Bad', sector: 'Other', history: badHistory }));
    assert.equal(await stocks.findBySymbol('BAD'), null);
});

test('AI: כשהמודל עמוס עוברים למודל גיבוי', async () => {
    const api = new AiApi('key', 'main-model');
    const tried = [];
    api.request = async url => {
        tried.push(url);
        if (url.includes('main-model')) throw new Error('503');
        return { candidates: [{ content: { parts: [{ text: JSON.stringify(ANALYSIS) }] } }] };
    };
    assert.deepEqual(await api.analyze({ companyName: 'IBM', symbol: 'IBM', sector: 'Other' }, []), ANALYSIS);
    assert.equal(tried.length, 2);
});
