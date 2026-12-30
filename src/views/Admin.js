/**
 * Admin.js - תצוגת מסך הניהול.
 * נכתב בעזרת כלי AI (Claude).
 */
import { renderStockRow } from '../components/stockParts.js';
import { escapeHtml } from '../utils/html.js';

/** @param stats - null למי שאינו מנהל */
export function renderAdminView({ stats, stocks }) {
    if (!stats) {
        return `
          <div class="empty">
            <h2>הגישה למנהלים בלבד</h2>
            <div class="btn-row"><a href="#home" class="btn btn-secondary">חזרה לעמוד הבית</a></div>
          </div>`;
    }

    return `
      <section class="section">
        <h2>ניהול מערכת</h2>
        <dl class="stats">
          <div><dt>משתמשים רשומים</dt><dd class="num">${stats.userCount}</dd></div>
          <div><dt>מניות במערכת</dt><dd class="num">${stocks.length}</dd></div>
        </dl>
      </section>

      <section class="section" aria-labelledby="popular-title">
        <div class="section-head"><h3 id="popular-title" class="section-title">המניות הפופולריות</h3></div>
        ${stats.popularStocks.length > 0
            ? `<ol class="points">${stats.popularStocks.map(stock => `<li><bdi>${escapeHtml(stock.companyName)}</bdi> – עוקבים: ${stock.followers}</li>`).join('')}</ol>`
            : '<p class="muted">עוד אין מניות במעקב.</p>'}
      </section>

      <section aria-labelledby="hot-title">
        <div class="section">
          <h3 id="hot-title" class="section-title">מניות חמות</h3>
          <p class="small muted">מניה חמה מופיעה ברצועה שבראש העמוד ומסומנת ב-HOT.</p>
        </div>
        <ul>
          ${stocks.map(stock => renderStockRow(stock, `
            <button class="btn ${stock.isHot ? 'btn-secondary' : 'btn-primary'}" data-action="toggle-hot" data-symbol="${escapeHtml(stock.symbol)}" data-hot="${stock.isHot}">${stock.isHot ? 'הסר HOT' : 'סמן HOT'}</button>`)).join('')}
        </ul>
      </section>`;
}
