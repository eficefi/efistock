/**
 * AdminPanel.js
 * -------------
 * ממשק ניהול מערכת (Admin Panel).
 * כולל:
 * 1. הגנת נתיב חמורה (Route Guard) המורשית אך ורק למשתמשים בעלי תפקיד AdminUser.
 * 2. פקדים לשינוי סטטוס מניות ל-"חמות" בעמוד הבית (AdminUser.updateHotStatus).
 * 3. ניהול נתוני המערכת ומעקב אחר הרשאות.
 */

import { escapeHtml } from '../utils/html.js';

export function renderAdminPanelView(currentUser, allStocks = []) {
    // ==========================================
    // Route Guard: בדיקת הרשאת AdminUser בלבד
    // ==========================================
    if (!currentUser || currentUser.role !== 'AdminUser') {
        return `
        <div class="glass-panel" style="max-width: 580px; margin: 40px auto; padding: 48px 32px; text-align: center; border-color: rgba(244, 63, 94, 0.4);">
          <div style="width: 64px; height: 64px; border-radius: 50%; background: rgba(244, 63, 94, 0.15); border: 1px solid rgba(244, 63, 94, 0.3); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i data-lucide="shield-alert" style="width: 28px; height: 28px; color: var(--bear-red);"></i>
          </div>
          <h2 style="font-size: 1.6rem; font-weight: 800; color: #fb7185; margin-bottom: 10px;">
            גישה נדחתה - הרשאת מנהל מערכת בלבד (Access Denied)
          </h2>
          <p style="color: var(--text-muted); font-size: 0.95rem; line-height: 1.6; margin-bottom: 24px;">
            אזור זה מוגבל אך ורק למשתמשים בעלי הרשאת <strong>AdminUser</strong>.
            ${currentUser ? `הנך מחובר כעת כ-<strong>${escapeHtml(currentUser.displayName || currentUser.email)}</strong> עם הרשאת <code>${escapeHtml(currentUser.role)}</code>.` : 'אינך מחובר כרגע למערכת.'}
          </p>
          <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
            ${!currentUser ? '<a href="#auth" class="btn btn-primary" style="padding: 10px 20px; text-decoration: none;">התחבר למערכת</a>' : ''}
            <a href="#home" class="btn btn-secondary" style="padding: 10px 20px; text-decoration: none;">
              חזרה לעמוד הבית
            </a>
          </div>
        </div>
        `;
    }

    return `
    <div style="display: flex; flex-direction: column; gap: 28px;">
      
      <!-- Admin Header Banner -->
      <section class="glass-panel" style="padding: 28px 32px; position: relative; overflow: hidden; border-color: rgba(99, 102, 241, 0.4);">
        <div style="position: absolute; top: -50px; left: -50px; width: 220px; height: 220px; background: linear-gradient(135deg, rgba(244, 63, 94, 0.3) 0%, rgba(99, 102, 241, 0.3) 100%); filter: blur(90px); opacity: 0.2; pointer-events: none;"></div>
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; background: rgba(244, 63, 94, 0.15); border: 1px solid rgba(244, 63, 94, 0.3); color: #fb7185; font-size: 0.8rem; font-weight: 600; margin-bottom: 10px;">
              <i data-lucide="shield" style="width: 14px; height: 14px;"></i>
              פאנל ניהול מאובטח • Admin Level 2
            </div>
            <h2 style="font-size: 1.85rem; font-weight: 800; margin-bottom: 6px;">
              שלום, ${escapeHtml(currentUser.displayName || 'מנהל מערכת')} 🛡️
            </h2>
            <p style="color: var(--text-muted); font-size: 0.95rem; margin: 0;">
              כאן תוכל לנהל את קטלוג המניות, לקבוע אילו מניות יופיעו כ-"חמות" בעמוד הבית, ולנטר את נתוני המערכת.
            </p>
          </div>

          <!-- Admin Quick Metrics -->
          <div style="display: flex; gap: 14px;">
            <div style="background: rgba(0,0,0,0.4); border: 1px solid var(--border-subtle); padding: 14px 20px; border-radius: var(--radius-sm); text-align: center;">
              <div style="font-size: 0.75rem; color: var(--text-muted);">סה"כ מניות בקטלוג</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: white; font-family: monospace;">
                ${allStocks.length}
              </div>
            </div>
            <div style="background: rgba(0,0,0,0.4); border: 1px solid var(--border-subtle); padding: 14px 20px; border-radius: var(--radius-sm); text-align: center;">
              <div style="font-size: 0.75rem; color: var(--text-muted);">מניות חמות פעילות</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: var(--bull-green); font-family: monospace;">
                ${allStocks.filter(s => s.isHot).length}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Manage Hot Status Table -->
      <section class="glass-panel" style="padding: 26px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
          <div>
            <h3 style="font-size: 1.25rem; margin: 0 0 4px 0;">ניהול סטטוס מניות חמות (updateHotStatus)</h3>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">
              הפעל או כבה את הדגל <code>isHot</code> במחלקת ה-OOP ובמסד הנתונים כדי לעדכן את תצוגת עמוד הבית
            </p>
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; text-align: right; font-size: 0.9rem;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-subtle); color: var(--text-muted); font-size: 0.8rem;">
                <th style="padding: 12px 14px;">סימול</th>
                <th style="padding: 12px 14px;">שם החברה</th>
                <th style="padding: 12px 14px;">סקטור</th>
                <th style="padding: 12px 14px;">מחיר שמור</th>
                <th style="padding: 12px 14px;">סטטוס חמה</th>
                <th style="padding: 12px 14px; text-align: left;">פעולת מנהל</th>
              </tr>
            </thead>
            <tbody>
              ${allStocks.map(stock => `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                  <td style="padding: 14px; font-family: monospace; font-weight: 700; color: white;">
                    ${escapeHtml(stock.symbol)}
                  </td>
                  <td style="padding: 14px; color: var(--text-muted);">
                    ${escapeHtml(stock.companyName)}
                  </td>
                  <td style="padding: 14px;">
                    <span class="badge" style="background: rgba(99, 102, 241, 0.1); color: #818cf8; font-size: 0.75rem;">
                      ${escapeHtml(stock.sector)}
                    </span>
                  </td>
                  <td style="padding: 14px; font-family: monospace; font-weight: 700; color: var(--accent-secondary);">
                    ${Number.isFinite(Number(stock.currentPrice)) ? `$${Number(stock.currentPrice).toFixed(2)}` : 'לא זמין'}
                  </td>
                  <td style="padding: 14px;">
                    ${stock.isHot 
                      ? '<span class="badge badge-bull">🔥 מניה חמה</span>' 
                      : '<span class="badge" style="background: rgba(255,255,255,0.05); color: var(--text-dim);">רגילה</span>'}
                  </td>
                  <td style="padding: 14px; text-align: left;">
                    <button class="admin-toggle-hot-btn btn ${stock.isHot ? 'btn-secondary' : 'btn-primary'}" data-symbol="${escapeHtml(stock.symbol)}" data-status="${stock.isHot ? 'false' : 'true'}" style="padding: 6px 12px; font-size: 0.75rem;">
                      ${stock.isHot ? 'הסר מסטטוס חמה' : 'הגדר כ-HOT 🔥'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

    </div>
    `;
}
