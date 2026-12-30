/**
 * Dashboard.js - תצוגת האזור האישי.
 * נכתב בעזרת כלי AI (Claude).
 */
import { renderArticleList } from '../components/articleList.js';
import { renderSectorSelect } from '../components/stockParts.js';
import { renderWatchlist } from '../components/stockLists.js';
import { escapeHtml } from '../utils/html.js';

export function renderDashboardView({ user, stocks, sector, favorites }) {
    if (!user) {
        return `
          <div class="empty">
            <h2>נדרשת התחברות</h2>
            <p>רשימת המעקב והכתבות השמורות פתוחות למשתמשים רשומים.</p>
            <div class="btn-row">
              <a href="#auth" class="btn btn-primary">התחברות / הרשמה</a>
              <a href="#home" class="btn btn-secondary">חזרה לעמוד הבית</a>
            </div>
          </div>`;
    }

    return `
      <section class="section">
        <h2>שלום, <bdi>${escapeHtml(user.displayName)}</bdi></h2>
        <dl class="stats">
          <div><dt>מניות במעקב</dt><dd class="num">${user.watchlist.items.length}</dd></div>
          <div><dt>סכום המחירים (מניה אחת מכל סוג)</dt><dd class="num">$${user.watchlist.getTotalPrice().toFixed(2)}</dd></div>
        </dl>
      </section>

      <section class="section">
        <form data-action="add-stock" class="inline-form">
          <input type="text" name="symbol" class="input" required maxlength="10" pattern="[A-Za-z][A-Za-z0-9.\\-]*" title="סימול באנגלית, למשל TSLA" placeholder="סימול, למשל TSLA" aria-label="סימול מניה להוספה" autocomplete="off" autocapitalize="characters">
          <button class="btn btn-primary">הוסף למעקב</button>
        </form>
      </section>

      <section aria-labelledby="watchlist-title">
        <div class="section">
          <div class="section-head">
            <h3 id="watchlist-title" class="section-title">רשימת המעקב <span class="muted">(${stocks.length})</span></h3>
            ${renderSectorSelect(user.watchlist.getSectors(), sector)}
          </div>
        </div>
        ${renderWatchlist(stocks)}
      </section>

      <section aria-labelledby="saved-title">
        <div class="section"><h3 id="saved-title" class="section-title">כתבות שמורות <span class="muted">(${favorites.length})</span></h3></div>
        ${favorites.length > 0
            ? renderArticleList(favorites, article => `<button class="icon-btn danger" data-action="remove-article" data-id="${article.id}" aria-label="הסר כתבה"><i data-lucide="trash-2"></i></button>`)
            : '<p class="empty">עוד לא שמרתם כתבות. לחצו על הסימנייה ליד כתבה בעמוד הבית.</p>'}
      </section>`;
}
