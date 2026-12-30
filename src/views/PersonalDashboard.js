/**
 * PersonalDashboard.js
 * --------------------
 * אזור אישי / דשבורד למשתמש רשום.
 * כולל:
 * 1. הגנת נתיב (Route Guard) המונעת מאורח לגשת ומפנה להתחברות.
 * 2. Watchlist Table - טבלת מניות המעקב של המשתמש.
 * 3. חישוב אגרגטיבי של שווי התיק הכולל (Watchlist.getTotalPortfolioValue).
 * 4. הוספה והסרה של מניות מרשימת המעקב בזמן אמת.
 */

import { renderWatchlistTable } from '../components/WatchlistTable.js';
import { escapeHtml } from '../utils/html.js';

export function renderPersonalDashboardView(
    currentUser,
    watchlist,
    watchlistError = '',
    selectedSector = 'ALL',
    visibleItems = null
) {
    // ==========================================
    // Route Guard: חסימת משתמש אורח (Guest)
    // ==========================================
    if (!currentUser) {
        return `
        <div class="glass-panel" style="max-width: 550px; margin: 40px auto; padding: 48px 32px; text-align: center;">
          <div style="width: 64px; height: 64px; border-radius: 50%; background: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.3); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i data-lucide="lock" style="width: 28px; height: 28px; color: var(--neutral-amber);"></i>
          </div>
          <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 10px;">אזור מוגן - נדרשת התחברות</h2>
          <p style="color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 24px;">
            הדשבורד האישי ורשימות המעקב שמורים למשתמשים רשומים בלבד. אנא התחבר למערכת או הירשם בחינם כדי לצפות בתיק שלך.
          </p>
          <div style="display: flex; gap: 12px; justify-content: center;">
            <a href="#auth" class="btn btn-primary" style="padding: 10px 24px; text-decoration: none;">
              <i data-lucide="log-in" style="width: 16px; height: 16px;"></i>
              מעבר להתחברות / הרשמה
            </a>
            <a href="#home" class="btn btn-secondary" style="padding: 10px 20px; text-decoration: none;">
              חזרה לעמוד הבית
            </a>
          </div>
        </div>
        `;
    }

    const items = watchlist ? watchlist.items : [];
    const displayedItems = visibleItems || items;
    const sectors = [...new Set(items.map(stock => stock.sector).filter(Boolean))].sort();
    const totalPortfolioValue = watchlist && typeof watchlist.getTotalPortfolioValue === 'function' 
        ? watchlist.getTotalPortfolioValue() 
        : items.reduce((sum, s) => sum + (s.currentPrice || s.price || 0), 0);

    return `
    <div style="display: flex; flex-direction: column; gap: 28px;">
      ${watchlistError ? `<div role="alert" class="glass-panel" style="padding: 14px 18px; color: #fb7185;">${escapeHtml(watchlistError)}</div>` : ''}
      
      <!-- User Welcome & Portfolio Valuation KPIs -->
      <section class="glass-panel" style="padding: 28px 32px; position: relative; overflow: hidden;">
        <div style="position: absolute; top: -50px; left: -50px; width: 220px; height: 220px; background: var(--accent-gradient); filter: blur(90px); opacity: 0.15; pointer-events: none;"></div>
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); color: var(--bull-green); font-size: 0.8rem; font-weight: 600; margin-bottom: 10px;">
              <i data-lucide="user-check" style="width: 14px; height: 14px;"></i>
              משתמש פעיל (${escapeHtml(currentUser.role)})
            </div>
            <h2 style="font-size: 1.85rem; font-weight: 800; margin-bottom: 6px;">
              שלום, ${escapeHtml(currentUser.displayName || currentUser.email)} 👋
            </h2>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin: 0;">
              ברוך הבא לדשבורד האישי שלך. כאן תוכל לנהל את רשימת המעקב, לסכם מחירים שמורים ולצפות בניתוחים.
            </p>
          </div>

          <!-- Watchlist price sum; this is not a holdings valuation -->
          <div style="background: rgba(0,0,0,0.4); border: 1px solid var(--border-subtle); padding: 20px 28px; border-radius: var(--radius-sm); text-align: left; min-width: 240px;">
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px; direction: rtl;">
              סכום מחירי המניות ברשימה:
            </div>
            <div style="font-size: 2.2rem; font-weight: 800; font-family: monospace; color: var(--accent-secondary);">
              $${totalPortfolioValue.toFixed(2)}
            </div>
            <div style="font-size: 0.75rem; color: var(--bull-green); margin-top: 4px; direction: rtl;">
              ללא כמויות אחזקה • ${items.length} מניות
            </div>
          </div>
        </div>
      </section>

      <!-- Quick Add Stock to Watchlist Bar -->
      <div class="glass-panel" style="padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="plus-circle" style="color: var(--accent-primary); width: 20px; height: 20px;"></i>
          <span style="font-weight: 600; font-size: 0.95rem;">הוספה מהירה של מניה לרשימת המעקב:</span>
        </div>
        <form id="dashboard-add-stock-form" style="display: flex; gap: 10px;">
          <input type="text" id="dashboard-stock-ticker" placeholder="הזן סימול (למשל: TSLA, GOOGL)..." style="padding: 8px 14px; border-radius: 8px; background: rgba(0,0,0,0.4); border: 1px solid var(--border-subtle); color: white; font-family: monospace; text-transform: uppercase; outline: none; width: 200px;">
          <button type="submit" class="btn btn-primary" style="padding: 8px 18px; font-size: 0.85rem;">
            הוסף למעקב
          </button>
        </form>
      </div>

      <!-- Main Watchlist Table Card -->
      <section class="glass-panel" style="padding: 26px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <div>
            <h3 style="font-size: 1.25rem; margin: 0 0 4px 0;">טבלת המניות במעקב (Watchlist Table)</h3>
            <span style="font-size: 0.8rem; color: var(--text-muted);">
              נתונים מסונכרנים ישירות מול מופע ה-OOP מסוג Watchlist ומסד הנתונים
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <label for="dashboard-sector-select" style="font-size: 0.8rem; color: var(--text-muted);">סינון לפי סקטור:</label>
            <select id="dashboard-sector-select" style="padding: 8px 10px; border-radius: 8px; background: #111827; color: white; border: 1px solid var(--border-subtle);">
              <option value="ALL" ${selectedSector === 'ALL' ? 'selected' : ''}>כל הסקטורים</option>
              ${sectors.map(sector => `<option value="${escapeHtml(sector)}" ${selectedSector === sector ? 'selected' : ''}>${escapeHtml(sector)}</option>`).join('')}
            </select>
            <span class="badge" style="background: rgba(99, 102, 241, 0.15); color: #818cf8;">
              ${displayedItems.length} נכסים מוצגים
            </span>
          </div>
        </div>

        ${renderWatchlistTable(displayedItems)}
      </section>

    </div>
    `;
}
