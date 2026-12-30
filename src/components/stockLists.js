/**
 * stockLists.js - רשימות מניות: רשימה עם כפתור פעולה, רצועת המניות החמות והעמודה הצדדית.
 * נכתב בעזרת כלי AI (Claude).
 */
import { escapeHtml } from '../utils/html.js';
import { renderStockRow, renderChange, formatPrice } from './stockParts.js';

const HOT_TAG = '<span class="tag tag-hot">HOT 🔥</span>';

/** רשימת המניות בעמוד הבית. כפתור הוספה מוצג רק למשתמש מחובר */
export function renderStockList(stocks, user) {
    if (stocks.length === 0) return '<p class="empty">לא נמצאו מניות מתאימות.</p>';
    return `<ul>${stocks.map(stock => {
        const symbol = escapeHtml(stock.symbol);
        let action = '';
        if (user) {
            action = user.watchlist.has(stock.symbol)
                ? `<button class="icon-btn" disabled aria-label="${symbol} כבר ברשימת המעקב"><i data-lucide="check-circle"></i></button>`
                : `<button class="icon-btn outlined" data-action="watch" data-symbol="${symbol}" aria-label="הוסף את ${symbol} למעקב"><i data-lucide="plus"></i></button>`;
        }
        return renderStockRow(stock, action, stock.isHot ? HOT_TAG : '');
    }).join('')}</ul>`;
}

/** רשימת המעקב באזור האישי, עם כפתור הסרה */
export function renderWatchlist(stocks) {
    if (stocks.length === 0) return '<p class="empty">הרשימה ריקה. הוסיפו מניה לפי הסימול שלה.</p>';
    return `<ul>${stocks.map(stock => {
        const symbol = escapeHtml(stock.symbol);
        return renderStockRow(
            stock,
            `<button class="icon-btn danger" data-action="unwatch" data-symbol="${symbol}" aria-label="הסר את ${symbol} מהמעקב"><i data-lucide="trash-2"></i></button>`,
            `<span class="tag">${escapeHtml(stock.sector)}</span>`
        );
    }).join('')}</ul>`;
}

export function renderTickerStrip(stocks, activeSymbol) {
    return `
      <nav class="ticker" aria-label="מניות חמות">
        ${stocks.filter(stock => stock.isHot).map(stock => `
          <a class="ticker-item ${stock.symbol === activeSymbol ? 'active' : ''}" href="#details?sym=${encodeURIComponent(stock.symbol)}">
            <strong><bdi>${escapeHtml(stock.symbol)}</bdi></strong>
            <span class="num">${formatPrice(stock.currentPrice)}</span>
            ${renderChange(stock)}
          </a>`).join('')}
      </nav>`;
}

export function renderWatchlistAside(user) {
    let body;
    if (!user) {
        body = `
          <div class="section">
            <p class="muted small aside-text">התחברו כדי לשמור מניות, לשמור כתבות ולקבל ניתוח AI.</p>
            <a href="#auth" class="btn btn-primary btn-block">התחברות / הרשמה</a>
          </div>`;
    } else if (user.watchlist.items.length === 0) {
        body = '<p class="section muted small">הרשימה ריקה. לחצו על + ליד מניה כדי להוסיף אותה.</p>';
    } else {
        body = `<ul>${user.watchlist.items.map(stock => renderStockRow(stock)).join('')}</ul>`;
    }
    return `
      <aside class="aside" aria-labelledby="aside-title">
        <div class="section aside-head"><h2 id="aside-title" class="section-title">רשימת המעקב שלי</h2></div>
        ${body}
      </aside>`;
}
