/**
 * Home.js
 * -------
 * עמוד הבית הראשי של EfiStock.
 * כולל:
 * 1. HotStocksGrid - גריד מניות חמות דינמי.
 * 2. תיבת חיפוש וסינון לפי Ticker או סקטור.
 * 3. מבזקי חדשות (News Sidebar) מ-NewsApiService.
 */

import { renderHotStocksGrid } from '../components/HotStocksGrid.js';
import { escapeHtml } from '../utils/html.js';

export function renderHomeView(hotStocks = [], newsArticles = [], searchQuery = '', selectedSector = 'ALL', newsMessage = '') {
    // סינון מניות לפי חיפוש וסקטור
    const filteredStocks = hotStocks.filter(stock => {
        const matchesQuery = !searchQuery || 
            stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
            stock.companyName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesSector = selectedSector === 'ALL' || stock.sector.toLowerCase() === selectedSector.toLowerCase();
        return matchesQuery && matchesSector;
    });

    return `
    <div style="display: flex; flex-direction: column; gap: 28px;">
       <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: -15px;">
            <h3 style="font-size: 1.25rem; display: flex; align-items: center; gap: 8px; margin: 0;">
              <i data-lucide="trending-up" style="color: var(--bull-green); width: 20px; height: 20px;"></i>
              מניות במעקב חם (Hot Stocks)
            </h3>

          </div>
      <!-- Filter Controls -->
      <section style="display: flex; justify-content: flex-end; align-items: center; direction: ltr;">

        <div style="display: flex; gap: 8px; align-items: center; rounded: 8px; background: rgba(0,0,0,0.28); padding: 3px 12px; border: 1px solid var(--border-subtle);border-radius: 40px;">
          <select id="home-sector-select" style="height: 38px; padding: 8px 12px; border-radius: 8px; background:#000; border: none; color: white; font-size: 0.85rem; outline: none; direction: rtl;">
            <option value="ALL" ${selectedSector === 'ALL' ? 'selected' : ''}>כל הסקטורים</option>
            <option value="Technology" ${selectedSector === 'Technology' ? 'selected' : ''}>Technology</option>
            <option value="Semiconductors" ${selectedSector === 'Semiconductors' ? 'selected' : ''}>Semiconductors</option>
            <option value="Automotive" ${selectedSector === 'Automotive' ? 'selected' : ''}>Automotive</option>
            <option value="Cloud & AI" ${selectedSector === 'Cloud & AI' ? 'selected' : ''}>Cloud & AI</option>
          </select>
        
          <div style="position: relative; direction: rtl;">
            <input type="text" id="home-search-input" value="${escapeHtml(searchQuery)}" placeholder="חפש מניה..." style="height: 40px; padding: 8px 36px 8px 12px; background: transparent; border: none; width: 200px;">
            <i data-lucide="search" style="position: absolute; right: 3px; top: 12px; width: 14px; height: 14px; color: var(--text-dim);"></i>
          </div>
          
        </div>
      </section>

      <!-- Main Layout: Hot Stocks (2/3) + News Sidebar (1/3) -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px; align-items: flex-start;">
        
        <!-- Left: Hot Stocks Grid -->
        <div>
         

          ${renderHotStocksGrid(filteredStocks)}
        </div>

        <!-- Right: Economic News Sidebar -->
        <aside class="glass-panel" style="padding: 22px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 style="font-size: 1.15rem; display: flex; align-items: center; gap: 8px; margin: 0;">
              <i data-lucide="newspaper" style="color: var(--accent-secondary); width: 18px; height: 18px;"></i>
              מבזקי כלכלה
            </h3>
            <span class="badge" style="background: rgba(6, 182, 212, 0.1); color: var(--accent-secondary); font-size: 0.7rem;">
              עדכוני שוק
            </span>
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px; max-height: 520px; overflow-y: auto;">
            ${newsArticles.length > 0 ? newsArticles.map(art => {
              const safeUrl = (() => {
                try {
                  const parsedUrl = new URL(art.url);
                  return ['http:', 'https:'].includes(parsedUrl.protocol) ? parsedUrl.href : '#';
                } catch {
                  return '#';
                }
              })();
              const articleTime = new Date(art.publishedAt);
              const timeLabel = Number.isNaN(articleTime.getTime())
                ? ''
                : articleTime.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
              return `
              <div style="background: rgba(255,255,255,0.025); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px; transition: var(--transition-smooth);">
                <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-dim); margin-bottom: 4px;">
                  <span style="color: #818cf8; font-weight: 600;">${escapeHtml(art.source || 'News')}</span>
                  <span>${timeLabel}</span>
                </div>
                <h5 style="font-size: 0.85rem; line-height: 1.4; margin: 0 0 6px 0; color: var(--text-main);">
                  ${escapeHtml(art.title)}
                </h5>
                <a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer" style="font-size: 0.725rem; color: var(--accent-secondary); text-decoration: none; display: inline-flex; align-items: center; gap: 4px;">
                  לכתבה המלאה
                  <i data-lucide="external-link" style="width: 10px; height: 10px;"></i>
                </a>
              </div>
            `}).join('') : `
              <div style="text-align: center; padding: 20px; color: var(--text-muted);">
                ${escapeHtml(newsMessage || 'לא נמצאו חדשות להצגה.')}
              </div>
            `}
          </div>
        </aside>

      </div>

    </div>
    `;
}
