/**
 * Navbar.js
 * ---------
 * סרגל הניווט הראשי של האפליקציה.
 * כולל ניווט בין מסכים, חיווי סטטוס סשן משתמש, וקיצורי דרך.
 */

import { escapeHtml } from '../utils/html.js';

export function renderNavbar(activeRoute = "home", currentUser = null) {
  return `
    <header style="padding: 16px 32px; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center; background: rgba(8, 12, 20, 0.92); backdrop-filter: blur(14px); position: sticky; top: 0; z-index: 100;">
      <!-- Logo & Brand -->
      <a href="#home" style="display: flex; align-items: center; gap: 12px; text-decoration: none;">
        <div style="width: 42px; height: 42px; border-radius: 12px; background: var(--accent-gradient); display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-glow);">
          <i data-lucide="line-chart" style="color: white; width: 22px; height: 22px;"></i>
        </div>
        <div>
          <h1 style="font-size: 1.45rem; line-height: 1.1; margin: 0;">
            <span class="gradient-text">EfiStock</span>
          </h1>
          <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0; direction: rtl;">מערכת מעקב וניתוח מניות</p>
        </div>
      </a>

      <!-- Navigation Links -->
      <nav style="display: flex; gap: 8px; align-items: center;">
        <a href="#home" class="nav-link ${activeRoute === "home" ? "active" : ""}" style="display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; color: ${activeRoute === "home" ? "white" : "var(--text-muted)"}; background: ${activeRoute === "home" ? "rgba(99, 102, 241, 0.2)" : "transparent"};">
          <i data-lucide="home" style="width: 16px; height: 16px;"></i>
          עמוד הבית
        </a>

        <a href="#details?sym=NVDA" class="nav-link ${activeRoute === "details" ? "active" : ""}" style="display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; color: ${activeRoute === "details" ? "white" : "var(--text-muted)"}; background: ${activeRoute === "details" ? "rgba(99, 102, 241, 0.2)" : "transparent"};">
          <i data-lucide="activity" style="width: 16px; height: 16px;"></i>
          פרטי מניה
        </a>

        <a href="#dashboard" class="nav-link ${activeRoute === "dashboard" ? "active" : ""}" style="display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; color: ${activeRoute === "dashboard" ? "white" : "var(--text-muted)"}; background: ${activeRoute === "dashboard" ? "rgba(99, 102, 241, 0.2)" : "transparent"};">
          <i data-lucide="layout-dashboard" style="width: 16px; height: 16px;"></i>
          דשבורד אישי ${!currentUser ? "" : ""}
        </a>

        ${currentUser?.role === "AdminUser" ? `
          <a href="#admin" class="nav-link ${activeRoute === "admin" ? "active" : ""}" style="display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; color: ${activeRoute === "admin" ? "white" : "var(--text-muted)"}; background: ${activeRoute === "admin" ? "rgba(244, 63, 94, 0.2)" : "transparent"};">
            <i data-lucide="shield" style="width: 16px; height: 16px;"></i>
            ניהול (Admin)
          </a>
        ` : ''}

        <a href="/study.html" target="_blank" style="display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 700; color: #a5b4fc; background: rgba(99, 102, 241, 0.15); border: 1px solid var(--border-glow);">
          <i data-lucide="award" style="width: 16px; height: 16px; color: #818cf8;"></i>
          📚 הכנה למבחן (שלבים 1-2)
        </a>
      </nav>

      <!-- User Session Actions -->
      <div style="display: flex; gap: 12px; align-items: center;">
        ${
          currentUser
            ? `
          <div style="display: flex; align-items: center; gap: 10px; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 6px 14px; border-radius: 999px;">
            <i data-lucide="${currentUser.role === "AdminUser" ? "shield" : "user-check"}" style="color: var(--bull-green); width: 16px; height: 16px;"></i>
            <span style="font-size: 0.85rem; font-weight: 600; color: var(--bull-green);">
              ${escapeHtml(currentUser.displayName || currentUser.email)}
            </span>
            <button id="nav-logout-btn" style="background: none; border: none; color: var(--bear-red); cursor: pointer; display: flex; align-items: center; padding: 2px;" title="התנתק">
              <i data-lucide="log-out" style="width: 14px; height: 14px;"></i>
            </button>
          </div>
        `
            : `
          <a href="#auth" class="btn btn-primary" style="padding: 8px 16px; font-size: 0.85rem; text-decoration: none;">
            <i data-lucide="log-in" style="width: 16px; height: 16px;"></i>
            התחברות / הרשמה
          </a>
        `
        }
      </div>
    </header>
    `;
}
