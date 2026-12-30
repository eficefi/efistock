/**
 * StockDetails.js
 * ---------------
 * עמוד פרטי מניה מלא.
 * כולל:
 * 1. מדדי מניה מלאים (מחיר, סקטור, שינוי יומי).
 * 2. גרף מחירים אינטראקטיבי מבוסס Chart.js (StockChart).
 * 3. כפתור ניתוח AI מהיר להפקת תובנות, סיכונים והזדמנויות השקעה.
 */

import { escapeHtml } from '../utils/html.js';

export function renderStockDetailsView(stock, aiAnalysis = '', isAiLoading = false, isInWatchlist = false, chartMessage = '') {
    if (!stock) {
        return `
            <div style="text-align: center; padding: 60px 20px; color: var(--text-muted);">
                <h4>מניה לא נמצאה</h4>
                <a href="#home" class="btn btn-primary" style="margin-top: 14px;">חזור לעמוד הבית</a>
            </div>
        `;
    }

    const price = Number(stock.currentPrice);
    const displayPrice = Number.isFinite(price) && price > 0 ? `$${price.toFixed(2)}` : 'לא זמין';
    const priceLabel = stock.priceSource === 'api' ? 'מחיר שנשמר מה-API' : 'מחיר דוגמה (לא עדכני)';

    return `
    <div style="display: flex; flex-direction: column; gap: 24px;">
      
      <!-- Top Stock Header & KPI Summary -->
      <section class="glass-panel" style="padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
        <div>
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
            <h2 style="font-size: 2.2rem; font-family: monospace; font-weight: 800; margin: 0;">
              ${escapeHtml(stock.symbol)}
            </h2>
            <span style="font-size: 1.25rem; color: var(--text-muted);">
              ${escapeHtml(stock.companyName)}
            </span>
            ${stock.isHot ? '<span class="badge badge-bull" style="font-size: 0.8rem;">HOT 🔥</span>' : ''}
          </div>
          <div style="font-size: 0.85rem; color: var(--accent-secondary);">
            סקטור ראשי: <strong>${escapeHtml(stock.sector)}</strong>
          </div>
        </div>

        <div style="display: flex; gap: 24px; align-items: center;">
          <div style="text-align: left;">
            <div style="font-size: 0.8rem; color: var(--text-muted);">${priceLabel}</div>
            <div style="font-size: 2.2rem; font-weight: 800; font-family: monospace; color: white;">
              ${displayPrice}
            </div>
          </div>

          <button id="details-toggle-watchlist-btn" class="btn ${isInWatchlist ? 'btn-secondary' : 'btn-primary'}" data-sym="${escapeHtml(stock.symbol)}" style="padding: 12px 20px;">
            <i data-lucide="${isInWatchlist ? 'check-circle' : 'plus'}" style="width: 16px; height: 16px;"></i>
            ${isInWatchlist ? 'במעקב שלך ✓' : 'הוסף ל-Watchlist'}
          </button>
        </div>
      </section>

      <!-- Chart & AI Insights Grid -->
      <div style="display: grid; grid-template-columns: 3fr 2fr; gap: 24px; align-items: stretch;">
        
        <!-- Interactive Chart.js Section -->
        <div class="glass-panel" style="padding: 24px; display: flex; flex-direction: column;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <i data-lucide="line-chart" style="color: var(--accent-primary); width: 20px; height: 20px;"></i>
              <h3 style="font-size: 1.15rem; margin: 0;">גרף תנועת שערים היסטורי (Chart.js)</h3>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-dim);">
              נתונים היסטוריים מ-Alpha Vantage
            </div>
          </div>

          <!-- Canvas Container -->
          <div style="position: relative; height: 350px; width: 100%;">
            ${chartMessage ? `<div role="status" style="display: grid; place-items: center; height: 100%; color: var(--text-muted); text-align: center; padding: 20px;">${escapeHtml(chartMessage)}</div>` : '<canvas id="stock-details-canvas"></canvas>'}
          </div>
        </div>

        <!-- Quick AI Analysis Section -->
        <div class="glass-panel" style="padding: 24px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <i data-lucide="bot" style="color: var(--accent-secondary); width: 20px; height: 20px;"></i>
                <h3 style="font-size: 1.15rem; margin: 0;">ניתוח יועץ ה-AI החכם</h3>
              </div>
              <button id="details-run-ai-btn" class="btn btn-secondary" ${isAiLoading ? 'disabled' : ''} style="padding: 6px 12px; font-size: 0.8rem;">
                <i data-lucide="sparkles" style="width: 14px; height: 14px;"></i>
                ${isAiLoading ? 'מנתח...' : 'רענן ניתוח AI'}
              </button>
            </div>

            <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 10px; padding: 18px; max-height: 330px; overflow-y: auto;">
              ${isAiLoading ? `
                <div style="text-align: center; padding: 40px 10px; color: var(--text-muted);">
                  <div style="font-size: 1.8rem; margin-bottom: 10px;">🤖</div>
                  <div>פונה למודל Gemini לחישוב סיכונים והזדמנויות...</div>
                </div>
              ` : `
                <div style="font-size: 0.85rem; line-height: 1.7; color: var(--text-main); white-space: pre-line;">
                  ${escapeHtml(aiAnalysis || 'לחץ על "רענן ניתוח AI" כדי להפיק דוח מעמיק עבור מניה זו.')}
                </div>
              `}
            </div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 12px; margin-top: 14px; font-size: 0.75rem; color: var(--text-dim); display: flex; justify-content: space-between;">
            <span>מודל: Google Gemini-1.5</span>
            <span>מתודה: AIService.analyzeStockWithAI</span>
          </div>
        </div>

      </div>

    </div>
    `;
}
