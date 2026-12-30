-- מסד הנתונים של EfiStock (SQLite), מנורמל.
-- נכתב בעזרת כלי AI (Claude).

CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,              -- תוצאת scrypt; הסיסמה עצמה לא נשמרת
    password_salt TEXT NOT NULL,
    display_name  TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'RegisteredUser' CHECK (role IN ('RegisteredUser', 'AdminUser')),
    created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- חשבונות שנפתחו עם Google (קשר 1:1 למשתמש)
CREATE TABLE IF NOT EXISTS google_accounts (
    firebase_uid TEXT PRIMARY KEY,
    user_id      INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sectors (
    id   INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS stocks (
    symbol       TEXT PRIMARY KEY,
    company_name TEXT NOT NULL,
    sector_id    INTEGER NOT NULL REFERENCES sectors(id),
    sample_price REAL,                        -- מוצג רק עד שמתקבל מחיר אמיתי
    is_hot       INTEGER NOT NULL DEFAULT 0 CHECK (is_hot IN (0, 1)),
    checked_at   INTEGER NOT NULL DEFAULT 0   -- מתי ניסינו לאחרונה לעדכן מחירים (אלפיות שנייה)
);

CREATE TABLE IF NOT EXISTS price_history (
    symbol TEXT NOT NULL REFERENCES stocks(symbol) ON DELETE CASCADE,
    date   TEXT NOT NULL,
    close  REAL NOT NULL CHECK (close > 0),
    PRIMARY KEY (symbol, date)
);

-- טבלה מקשרת: משתמש עוקב אחרי הרבה מניות, ולמניה יש הרבה עוקבים (N:M)
CREATE TABLE IF NOT EXISTS watchlists (
    user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol   TEXT NOT NULL REFERENCES stocks(symbol) ON DELETE CASCADE,
    added_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, symbol)
);

CREATE TABLE IF NOT EXISTS favorite_news (
    id           INTEGER PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title        TEXT NOT NULL,
    url          TEXT NOT NULL,
    source       TEXT NOT NULL,
    published_at TEXT,
    UNIQUE (user_id, url)
);

CREATE TABLE IF NOT EXISTS ai_analyses (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol     TEXT NOT NULL REFERENCES stocks(symbol) ON DELETE CASCADE,
    summary    TEXT NOT NULL,
    sentiment  TEXT NOT NULL CHECK (sentiment IN ('positive', 'neutral', 'negative')),
    risk_level INTEGER NOT NULL CHECK (risk_level BETWEEN 1 AND 5),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_points (
    id          INTEGER PRIMARY KEY,
    analysis_id INTEGER NOT NULL REFERENCES ai_analyses(id) ON DELETE CASCADE,
    kind        TEXT NOT NULL CHECK (kind IN ('risk', 'opportunity')),
    text        TEXT NOT NULL
);

-- מניה עם שם הסקטור, מחיר הסגירה האחרון והשינוי מהיום שלפניו
CREATE VIEW IF NOT EXISTS stock_details AS
WITH ranked AS (
    SELECT symbol, date, close,
           LEAD(close) OVER (PARTITION BY symbol ORDER BY date DESC) AS previous_close,
           ROW_NUMBER() OVER (PARTITION BY symbol ORDER BY date DESC) AS position
    FROM price_history
)
SELECT stocks.symbol,
       stocks.company_name AS companyName,
       sectors.name        AS sector,
       stocks.is_hot       AS isHot,
       COALESCE(ranked.close, stocks.sample_price)            AS currentPrice,
       (ranked.close / ranked.previous_close - 1) * 100       AS changePercent,
       CASE WHEN ranked.close IS NULL THEN 'sample' ELSE 'api' END AS priceSource,
       ranked.date         AS priceDate
FROM stocks
JOIN sectors ON sectors.id = stocks.sector_id
LEFT JOIN ranked ON ranked.symbol = stocks.symbol AND ranked.position = 1;

-- כמה משתמשים עוקבים אחרי כל מניה
CREATE VIEW IF NOT EXISTS popular_stocks AS
SELECT stocks.symbol, stocks.company_name AS companyName, COUNT(*) AS followers
FROM watchlists
JOIN stocks ON stocks.symbol = watchlists.symbol
GROUP BY stocks.symbol
ORDER BY followers DESC, stocks.symbol;
