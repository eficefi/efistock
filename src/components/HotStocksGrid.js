/**
 * HotStocksGrid.js
 * ----------------
 * רכיב גריד דינמי המציג את המניות החמות במערכת.
 */

import { escapeHtml } from '../utils/html.js';

export function renderHotStocksGrid(stocks = []) {
    if (!stocks || stocks.length === 0) {
        return `
            <div style="text-align: center; padding: 40px; color: var(--text-muted); background: rgba(0,0,0,0.2); border-radius: var(--radius-md);">
                אין מניות חמות להצגה כרגע.
            </div>
        `;
    }

    return `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px;">
      ${stocks.map(stock => {
        const symbol = escapeHtml(stock.symbol);
        const companyName = escapeHtml(stock.companyName);
        const sector = escapeHtml(stock.sector);
        const price = Number(stock.currentPrice);
        const priceLabel = stock.priceSource === 'api' ? 'מחיר API שמור' : 'מחיר דוגמה';
        return `
        <div class="glass-panel" style="padding: 20px; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
          ${stock.isHot ? `
            <div style="position: absolute; top: 12px; left: 12px;">
              <span class="badge badge-bull" style="font-size: 0.7rem; padding: 2px 8px;">HOT 🔥</span>
            </div>
          ` : ''}
          <div>
            <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 4px;">
              <h4 style="font-size: 1.4rem; font-family: monospace; font-weight: 800; margin: 0;">${symbol}</h4>
              <span style="font-size: 0.85rem; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 140px;">
                ${companyName}
              </span>
            </div>
            <div style="font-size: 0.75rem; color: var(--accent-secondary); margin-bottom: 14px;">
              ${sector}
            </div>

            <div style="margin-bottom: 16px;">
              <div style="font-size: 1.5rem; font-weight: 800; color: var(--text-main); font-family: monospace;">
                ${Number.isFinite(price) && price > 0 ? `$${price.toFixed(2)}` : 'לא זמין'}
              </div>
              <span style="font-size: 0.75rem; color: var(--text-muted);">
                ${priceLabel}
              </span>
            </div>
          </div>

          <div style="display: flex; gap: 8px;">
            <a href="#details?sym=${encodeURIComponent(stock.symbol)}" class="btn btn-secondary" style="flex: 1; font-size: 0.8rem; padding: 7px; text-decoration: none;">
              גרף ופרטים
            </a>
            <button class="add-to-watchlist-quick btn btn-primary" data-symbol="${symbol}" data-price="${price}" style="padding: 7px 12px;" title="הוסף למעקב">
              <i data-lucide="plus" style="width: 14px; height: 14px;"></i>
            </button>
          </div>
        </div>
      `;
      }).join('')}
    </div>
    `;
}
