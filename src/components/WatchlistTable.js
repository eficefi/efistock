/**
 * WatchlistTable.js
 * -----------------
 * רכיב טבלת מעקב אישית המציג את המניות השמורות של המשתמש.
 */

import { escapeHtml } from '../utils/html.js';

export function renderWatchlistTable(watchlistItems = []) {
    if (!watchlistItems || watchlistItems.length === 0) {
        return `
            <div style="text-align: center; padding: 40px; color: var(--text-muted); background: rgba(0,0,0,0.25); border-radius: var(--radius-md); border: 1px dashed var(--border-subtle);">
                <div style="font-size: 2rem; margin-bottom: 8px;">📂</div>
                <h4 style="font-size: 1.1rem; color: var(--text-main); margin-bottom: 6px;">רשימת המעקב שלך ריקה</h4>
                <p style="font-size: 0.85rem; max-width: 320px; margin: 0 auto 16px;">
                    חפש מניות בעמוד הבית או לחץ על כפתור ה-+ כדי להתחיל לעקוב אחרי נכסים.
                </p>
                <a href="#home" class="btn btn-primary" style="font-size: 0.85rem; text-decoration: none;">
                    עבור לעמוד הבית והוסף מניות
                </a>
            </div>
        `;
    }

    return `
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; text-align: right; font-size: 0.9rem;">
        <thead>
          <tr style="border-bottom: 1px solid var(--border-subtle); color: var(--text-muted); font-size: 0.8rem;">
            <th style="padding: 12px 14px;">סימול (Ticker)</th>
            <th style="padding: 12px 14px;">שם החברה</th>
            <th style="padding: 12px 14px;">סקטור</th>
            <th style="padding: 12px 14px;">מחיר שמור</th>
            <th style="padding: 12px 14px; text-align: left;">פעולות</th>
          </tr>
        </thead>
        <tbody>
          ${watchlistItems.map(stock => `
            ${(() => {
              const symbol = escapeHtml(stock.symbol);
              const price = Number(stock.currentPrice || stock.price || 0);
              return `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); transition: var(--transition-smooth);">
              <td style="padding: 14px; font-family: monospace; font-weight: 700; font-size: 1rem; color: white;">
                ${symbol}
              </td>
              <td style="padding: 14px; color: var(--text-muted);">
                ${escapeHtml(stock.companyName)}
              </td>
              <td style="padding: 14px;">
                <span class="badge" style="background: rgba(99, 102, 241, 0.1); color: #818cf8; font-size: 0.75rem;">
                  ${escapeHtml(stock.sector)}
                </span>
              </td>
              <td style="padding: 14px; font-family: monospace; font-weight: 700; color: var(--accent-secondary); font-size: 1rem;">
                ${Number.isFinite(price) ? `$${price.toFixed(2)}` : 'לא זמין'}
              </td>
              <td style="padding: 14px; text-align: left;">
                <div style="display: inline-flex; gap: 8px;">
                  <a href="#details?sym=${encodeURIComponent(stock.symbol)}" class="btn btn-secondary" style="padding: 5px 10px; font-size: 0.75rem; text-decoration: none;">
                    גרף וניתוח AI
                  </a>
                  <button class="remove-from-watchlist-btn btn btn-secondary" data-symbol="${symbol}" style="padding: 5px 8px; color: var(--bear-red);" title="הסר מניה">
                    <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
                  </button>
                </div>
              </td>
            </tr>
              `;
            })()}
          `).join('')}
        </tbody>
      </table>
    </div>
    `;
}
