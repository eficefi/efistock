/**
 * stockParts.js - חלקי תצוגה קטנים (User Controls) שמשותפים לכל המסכים.
 * נכתב בעזרת כלי AI (Claude).
 */

import { escapeHtml } from '../utils/html.js';

const AVATAR_COLORS = ['#1763cf', '#08804f', '#7a3fc4', '#b4480f', '#0b7285', '#b02a5b'];

export function renderAvatar(name, extraClass = '') {
    const text = String(name || '?');
    const hash = [...text].reduce((sum, char) => sum + char.codePointAt(0), 0);
    const color = AVATAR_COLORS[hash % AVATAR_COLORS.length];
    return `<span class="avatar ${extraClass}" style="--avatar: ${color}" aria-hidden="true">${escapeHtml([...text][0].toUpperCase())}</span>`;
}

export function formatPrice(value) {
    const price = Number(value);
    return Number.isFinite(price) && price > 0 ? `$${price.toFixed(2)}` : 'לא זמין';
}

/** שינוי יומי; ריק כשאין נתון אמיתי */
export function renderChange(stock) {
    const change = stock.changePercent;
    if (change === null || !Number.isFinite(change)) return '';
    return `<span class="num ${change < 0 ? 'down' : 'up'}">${change < 0 ? '' : '+'}${change.toFixed(2)}%</span>`;
}

/** שורת מניה: סמל, שם, מחיר ושינוי, ופעולה אופציונלית בסוף */
export function renderStockRow(stock, actionHtml = '', tagsHtml = '') {
    const note = renderChange(stock)
        || `<span class="small muted">${stock.priceSource === 'api' ? 'מחיר API שמור' : 'מחיר דוגמה'}</span>`;
    return `
      <li class="row">
        <a class="row-main" href="#details?sym=${encodeURIComponent(stock.symbol)}">
          ${renderAvatar(stock.symbol)}
          <span class="row-text">
            <span class="row-symbol"><bdi>${escapeHtml(stock.symbol)}</bdi> ${tagsHtml}</span>
            <span class="row-company small muted" dir="ltr">${escapeHtml(stock.companyName)}</span>
          </span>
          <span class="row-price">
            <strong class="num">${formatPrice(stock.currentPrice)}</strong>
            <span class="small">${note}</span>
          </span>
        </a>
        ${actionHtml}
      </li>`;
}

export function renderSectorSelect(sectors, selected) {
    return `
      <select class="input input-auto" data-action="filter" aria-label="סינון לפי סקטור">
        <option value="">כל הסקטורים</option>
        ${sectors.map(sector => `<option ${sector === selected ? 'selected' : ''}>${escapeHtml(sector)}</option>`).join('')}
      </select>`;
}
