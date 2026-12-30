/**
 * Home.js - תצוגת עמוד הבית.
 * נכתב בעזרת כלי AI (Claude).
 */
import { renderArticleList } from '../components/articleList.js';
import { renderSectorSelect } from '../components/stockParts.js';
import { renderStockList } from '../components/stockLists.js';
import { escapeHtml } from '../utils/html.js';

export function renderHomeView({ stocks, sectors, query, sector, news, newsMessage, favorites, user }) {
    const renderSaveButton = (article, index) => {
        if (!user) return '';
        const saved = favorites.find(favorite => favorite.url === article.url);
        return saved
            ? `<button class="icon-btn" data-action="remove-article" data-id="${saved.id}" aria-label="הסר מהכתבות השמורות"><i data-lucide="bookmark-check"></i></button>`
            : `<button class="icon-btn" data-action="save-article" data-index="${index}" aria-label="שמור כתבה"><i data-lucide="bookmark"></i></button>`;
    };

    return `
      <div class="filters">
        <div class="search">
          <i data-lucide="search"></i>
          <input type="text" id="home-search" class="input" data-action="search" value="${escapeHtml(query)}" placeholder="חיפוש מניה" aria-label="חיפוש מניה" autocomplete="off">
        </div>
        ${renderSectorSelect(sectors, sector)}
      </div>

      <section aria-label="מניות">${renderStockList(stocks, user)}</section>

      <section aria-labelledby="news-title">
        <div class="section"><h2 id="news-title" class="section-title">מבזקי כלכלה</h2></div>
        ${news.length > 0 ? renderArticleList(news, renderSaveButton) : `<p class="empty">${escapeHtml(newsMessage)}</p>`}
      </section>`;
}
