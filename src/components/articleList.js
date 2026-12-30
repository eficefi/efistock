/**
 * articleList.js - פיד כתבות, בעמוד הבית ובאזור האישי.
 * נכתב בעזרת כלי AI (Claude).
 */
import { escapeHtml } from '../utils/html.js';
import { renderAvatar } from './stockParts.js';

/** רק קישורי http/https, כדי שכתבה לא תוכל להריץ קוד */
function getSafeUrl(url) {
    const parsed = URL.parse(url);
    return ['http:', 'https:'].includes(parsed?.protocol) ? parsed.href : '';
}

function formatTime(value) {
    const time = new Date(value ?? NaN);
    if (Number.isNaN(time.getTime())) return '';
    return time.toLocaleString('he-IL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** @param {(article, index) => string} renderAction - כפתור לכל כתבה, או מחרוזת ריקה */
export function renderArticleList(articles, renderAction) {
    return articles.map((article, index) => {
        const url = getSafeUrl(article.url);
        return `
          <article class="post">
            ${renderAvatar(article.source)}
            <div class="post-body">
              <div class="post-meta">
                <strong><bdi>${escapeHtml(article.source)}</bdi></strong>
                <span class="muted">${formatTime(article.publishedAt)}</span>
              </div>
              <h3 class="post-title" dir="auto">${escapeHtml(article.title)}</h3>
              ${article.description ? `<p class="post-text" dir="auto">${escapeHtml(article.description)}</p>` : ''}
              ${url ? `<a class="post-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">לכתבה המלאה <i data-lucide="external-link"></i></a>` : ''}
            </div>
            ${renderAction(article, index)}
          </article>`;
    }).join('');
}
