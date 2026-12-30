/**
 * StockDetails.js - תצוגת עמוד מניה.
 * נכתב בעזרת כלי AI (Claude).
 */
import { renderAvatar, renderChange, formatPrice } from '../components/stockParts.js';
import { escapeHtml } from '../utils/html.js';

const renderPoints = (title, points) => `
    <div>
      <h4>${title}</h4>
      <ul class="points">${points.map(point => `<li>${escapeHtml(point)}</li>`).join('')}</ul>
    </div>`;

function renderAnalysis(analysis) {
    const tone = { positive: 'tag-hot', negative: 'tag-bad' }[analysis.sentiment] ?? '';
    return `
      <div class="analysis">
        <div class="btn-row">
          <span class="tag ${tone}">מגמה: ${analysis.sentimentLabel}</span>
          <span class="tag">סיכון: ${analysis.riskLevel} מתוך 5</span>
        </div>
        <p>${escapeHtml(analysis.summary)}</p>
        ${renderPoints('הזדמנויות', analysis.opportunities)}
        ${renderPoints('סיכונים', analysis.risks)}
        <p class="small muted">נוצר על ידי AI ב-${analysis.createdAt.toLocaleString('he-IL', { dateStyle: 'short', timeStyle: 'short' })}. ייתכנו טעויות, ואין זה ייעוץ השקעות.</p>
      </div>`;
}

function renderAnalysisBody(analysis, isAnalyzing, user) {
    if (!user) return '<p class="muted"><a class="link" href="#auth">התחברו</a> כדי לקבל ניתוח AI של המניה.</p>';
    if (isAnalyzing) return '<p role="status" class="muted">מנתח את המניה. זה לוקח כ-10 שניות...</p>';
    return analysis ? renderAnalysis(analysis) : '<p class="muted">עוד אין ניתוח למניה הזו.</p>';
}

export function renderStockDetailsView({ stock, hasHistory, analysis, isAnalyzing, user }) {
    const isWatched = user?.watchlist.has(stock.symbol);
    return `
      <section class="section">
        <div class="section-head">
          <div class="stock-head">
            ${renderAvatar(stock.symbol, 'avatar-lg')}
            <div>
              <h2><bdi>${escapeHtml(stock.companyName)}</bdi></h2>
              <span class="muted"><bdi>${escapeHtml(stock.symbol)}</bdi></span>
              <span class="tag">${escapeHtml(stock.sector)}</span>
              ${stock.isHot ? '<span class="tag tag-hot">HOT 🔥</span>' : ''}
            </div>
          </div>
          ${user ? `
            <button class="btn ${isWatched ? 'btn-secondary' : 'btn-primary'}" data-action="${isWatched ? 'unwatch' : 'watch'}">
              <i data-lucide="${isWatched ? 'check-circle' : 'plus'}"></i>${isWatched ? 'במעקב' : 'הוסף למעקב'}
            </button>` : ''}
        </div>
        <div class="stock-price">
          <strong class="num">${formatPrice(stock.currentPrice)}</strong>
          ${renderChange(stock)}
          <span class="small muted">${stock.priceSource === 'api' ? 'מחיר סגירה אחרון' : 'מחיר דוגמה (לא עדכני)'}</span>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h3 class="section-title">מחירי סגירה</h3>
          <span class="small muted">Alpha Vantage</span>
        </div>
        <div class="chart-box">
          ${hasHistory ? '<canvas id="stock-chart"></canvas>' : '<p class="chart-msg">המחירים עוד לא התקבלו. השרת מעדכן אותם ברקע, נסו שוב בעוד כמה דקות.</p>'}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <h3 class="section-title">ניתוח AI</h3>
          ${user ? `
            <button class="btn btn-secondary" data-action="analyze" ${isAnalyzing ? 'disabled' : ''}>
              <i data-lucide="sparkles"></i>${isAnalyzing ? 'מנתח...' : analysis ? 'ניתוח חדש' : 'נתח את המניה'}
            </button>` : ''}
        </div>
        ${renderAnalysisBody(analysis, isAnalyzing, user)}
      </section>`;
}
