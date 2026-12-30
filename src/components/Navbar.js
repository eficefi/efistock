/**
 * Navbar.js - סרגל עליון וניווט ראשי.
 * הניווט הוא סרגל תחתון בנייד ועמודה צדדית במסך רחב (ראו style.css).
 * נכתב בעזרת כלי AI (Claude).
 */

import { escapeHtml } from '../utils/html.js';

export function renderNavbar(currentUser = null) {
  return `
    <header class="topbar">
      <a href="#home" class="brand" aria-label="EfiStock - עמוד הבית">
        <span class="brand-mark"><i data-lucide="line-chart"></i></span>
        EfiStock
      </a>
      ${currentUser ? `
        <div class="user-box">
          <span class="user-name"><bdi>${escapeHtml(currentUser.displayName)}</bdi></span>
          <button id="logout" class="icon-btn" title="התנתק" aria-label="התנתק"><i data-lucide="log-out"></i></button>
        </div>
      ` : '<a href="#auth" class="btn btn-primary">התחברות</a>'}
    </header>
    `;
}

export function renderNavigation(activeRoute = 'home', currentUser = null) {
  const links = [
    { route: 'home', href: '#home', icon: 'home', label: 'בית' },
    { route: 'details', href: '#details', icon: 'activity', label: 'פרטי מניה' }
  ];
  if (currentUser) {
    links.push({ route: 'dashboard', href: '#dashboard', icon: 'layout-dashboard', label: 'אזור אישי' });
  }
  if (currentUser?.canManageStocks()) {
    links.push({ route: 'admin', href: '#admin', icon: 'shield', label: 'ניהול' });
  }

  return `
    <nav class="nav" aria-label="ניווט ראשי">
      ${links.map(link => `
        <a href="${link.href}" class="nav-link ${activeRoute === link.route ? 'active' : ''}" ${activeRoute === link.route ? 'aria-current="page"' : ''} title="${link.label}">
          <i data-lucide="${link.icon}"></i><span>${link.label}</span>
        </a>`).join('')}
      ${import.meta.env.DEV ? `
        <a href="/study.html" target="_blank" class="nav-link" title="הכנה למבחן">
          <i data-lucide="award"></i><span>הכנה למבחן</span>
        </a>` : ''}
    </nav>
    `;
}
