import './style.css';
import { 
  createIcons, 
  Activity, 
  Database, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Terminal, 
  LineChart, 
  Plus, 
  Trash2, 
  Bot, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle,
  Server,
  Cloud,
  FileText,
  UserCheck,
  LogIn,
  UserPlus,
  LogOut,
  Lock,
  Mail,
  User as UserIcon,
  Shield,
  Search,
  ExternalLink,
  Newspaper,
  TrendingUp,
  RefreshCw,
  Filter,
  BarChart3,
  Award,
  Hash,
  Home,
  LayoutDashboard,
  ShieldAlert,
  PlusCircle
} from 'lucide';

import { User, RegisteredUser, AdminUser, Stock, Watchlist } from './models/index.js';
import { 
  FirebaseService, 
  AuthService, 
  StockApiService, 
  NewsApiService, 
  AIService 
} from './services/index.js';

import { 
  renderNavbar, 
  StockChart, 
  renderHotStocksGrid, 
  renderWatchlistTable 
} from './components/index.js';

import { 
  renderHomeView, 
  renderStockDetailsView, 
  renderPersonalDashboardView, 
  renderAdminPanelView, 
  renderAuthView 
} from './views/index.js';

// ==========================================
// Application State & Initial Setup
// ==========================================

console.log('🚀 Initializing EfiStock Single Page Application...');

const stockApi = new StockApiService();
const newsApi = new NewsApiService();
const aiService = new AIService();

// 1. Initial Stocks Catalog (OOP Stock Instances)
const stocksCatalog = [
  new Stock('NVDA', 'NVIDIA Corporation', 143.60, 'Semiconductors', true),
  new Stock('AAPL', 'Apple Inc.', 236.40, 'Technology', true),
  new Stock('TSLA', 'Tesla Inc.', 219.10, 'Automotive', true),
  new Stock('MSFT', 'Microsoft Corporation', 428.50, 'Cloud & AI', true),
  new Stock('AMZN', 'Amazon.com Inc.', 187.90, 'Technology', false),
  new Stock('GOOGL', 'Alphabet Inc.', 165.20, 'Technology', false),
  new Stock('META', 'Meta Platforms Inc.', 585.30, 'Technology', true)
];

// 2. Initial User & Watchlist (OOP Composition)
let currentUser = AuthService.getCurrentUser();
const userWatchlist = new Watchlist('wl_default', currentUser ? currentUser.uid : 'guest');
userWatchlist.addStock(stocksCatalog[0]); // NVDA
userWatchlist.addStock(stocksCatalog[1]); // AAPL

// 3. Initial Instant News Articles (No network blocking!)
let newsArticles = [
  {
    title: "Tech Giants Rally as AI Chip Demand Surges Across Enterprise Sectors",
    description: "Semiconductor and cloud computing leaders continue record-breaking momentum driven by artificial intelligence infrastructure expansion.",
    url: "https://finance.yahoo.com",
    publishedAt: new Date().toISOString(),
    source: "MarketWatch"
  },
  {
    title: "Federal Reserve Signals Cautious Path on Interest Rate Adjustments",
    description: "Central bank officials highlight stable labor market metrics while assessing inflation cooling trends before the upcoming rate decision.",
    url: "https://www.bloomberg.com",
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    source: "Bloomberg"
  },
  {
    title: "S&P 500 Holds Near All-Time Highs Following Strong Corporate Earnings",
    description: "Wall Street indices register solid gains led by communications and technology stocks beating Wall Street consensus quarterly targets.",
    url: "https://www.reuters.com",
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    source: "Reuters"
  }
];

// 4. View & Route State
let currentRoute = 'home';
let selectedDetailSymbol = 'NVDA';
let homeSearchQuery = '';
let homeSelectedSector = 'ALL';
let authActiveTab = 'signin';
let authMessage = { text: '', type: '' };

const stockAiCache = {};
let isAiDetailsLoading = false;
let currentChartInstance = null;

const appContainer = document.querySelector('#app');

// ==========================================
// Route Management
// ==========================================

function parseRoute() {
  try {
    const hash = window.location.hash || '#home';
    const [routePath, queryString] = hash.replace('#', '').split('?');
    currentRoute = routePath || 'home';

    if (queryString) {
      const params = new URLSearchParams(queryString);
      if (params.has('sym')) {
        selectedDetailSymbol = params.get('sym').toUpperCase();
      }
    }

    renderApp();
  } catch (err) {
    console.error('Error in parseRoute:', err);
  }
}

// ==========================================
// Main App Renderer (With Error Boundary)
// ==========================================

function renderApp() {
  if (!appContainer) {
    console.error('#app element not found in DOM!');
    return;
  }

  try {
    currentUser = AuthService.getCurrentUser();

    // Find active stock for details
    const currentDetailStock = stocksCatalog.find(s => s.symbol === selectedDetailSymbol) || stocksCatalog[0];
    const isInWatchlist = userWatchlist.items.some(s => s.symbol === currentDetailStock.symbol);

    // Destroy previous chart if leaving details view
    if (currentRoute !== 'details' && currentChartInstance) {
      try {
        currentChartInstance.destroy();
      } catch (e) {
        // ignore
      }
      currentChartInstance = null;
    }

    // 1. Build View Content
    let viewHtml = '';
    switch (currentRoute) {
      case 'details':
        viewHtml = renderStockDetailsView(
          currentDetailStock, 
          stockAiCache[currentDetailStock.symbol] || '', 
          isAiDetailsLoading, 
          isInWatchlist
        );
        break;

      case 'dashboard':
        viewHtml = renderPersonalDashboardView(currentUser, userWatchlist);
        break;

      case 'admin':
        viewHtml = renderAdminPanelView(currentUser, stocksCatalog);
        break;

      case 'auth':
        viewHtml = renderAuthView(authActiveTab, authMessage);
        break;

      case 'home':
      default:
        viewHtml = renderHomeView(
          stocksCatalog, 
          newsArticles, 
          homeSearchQuery, 
          homeSelectedSector
        );
        break;
    }

    // 2. Render Shell (Navbar + Main Content + Footer)
    appContainer.innerHTML = `
      ${renderNavbar(currentRoute, currentUser)}

      <main style="max-width: 1240px; margin: 0 auto; padding: 32px 24px; width: 100%; direction: rtl; min-height: 80vh;">
        ${viewHtml}
      </main>

      <!-- Footer -->
      <footer style="border-top: 1px solid var(--border-subtle); padding: 24px 32px; background: rgba(8, 12, 20, 0.95); text-align: center; color: var(--text-dim); font-size: 0.85rem; direction: rtl;">
        <div style="display: flex; justify-content: space-between; align-items: center; max-width: 1240px; margin: 0 auto; flex-wrap: wrap; gap: 12px;">
          <div>
            <strong style="color: var(--text-main);">EfiStock Terminal</strong> • מערכת מעקב וניתוח מניות
          </div>
          <div style="display: flex; gap: 16px;">
            <a href="#home" style="color: var(--text-muted); text-decoration: none;">עמוד הבית</a>
            <a href="#details?sym=NVDA" style="color: var(--text-muted); text-decoration: none;">פרטי מניה</a>
            <a href="#dashboard" style="color: var(--text-muted); text-decoration: none;">אזור אישי</a>
            <a href="#admin" style="color: var(--text-muted); text-decoration: none;">ניהול</a>
          </div>
        </div>
      </footer>
    `;

    // 3. Post-Render Chart Initialization for Stock Details
    if (currentRoute === 'details') {
      const canvas = document.querySelector('#stock-details-canvas');
      if (canvas) {
        try {
          currentChartInstance = new StockChart(canvas);
          currentChartInstance.render(currentDetailStock.symbol, currentDetailStock.currentPrice);
        } catch (chartErr) {
          console.warn('Chart render warning:', chartErr);
        }
      }
    }

    // 4. Attach Event Handlers
    attachEventHandlers(currentDetailStock);

    // 5. Initialize Icons safely
    try {
      createIcons({
        icons: {
          Activity,
          Database,
          Layers,
          Cpu,
          ShieldCheck,
          Terminal,
          LineChart,
          Plus,
          Trash2,
          Bot,
          Sparkles,
          CheckCircle,
          AlertTriangle,
          Server,
          Cloud,
          FileText,
          UserCheck,
          LogIn,
          UserPlus,
          LogOut,
          Lock,
          Mail,
          User: UserIcon,
          Shield,
          Search,
          ExternalLink,
          Newspaper,
          TrendingUp,
          RefreshCw,
          Filter,
          BarChart3,
          Award,
          Hash,
          Home,
          LayoutDashboard,
          ShieldAlert,
          PlusCircle
        }
      });
    } catch (iconErr) {
      console.warn('Icons init warning:', iconErr);
    }

  } catch (renderError) {
    console.error('Critical Render Error:', renderError);
    appContainer.innerHTML = `
      <div style="padding: 40px; text-align: center; color: var(--bear-red); direction: rtl;">
        <h2>שגיאה בטעינת הממשק</h2>
        <p style="color: var(--text-muted);">${renderError.message}</p>
        <button onclick="window.location.hash='#home'; window.location.reload();" class="btn btn-primary" style="margin-top: 16px;">
          רענן וחזור לעמוד הבית
        </button>
      </div>
    `;
  }
}

// ==========================================
// Event Handlers
// ==========================================

function attachEventHandlers(currentDetailStock) {
  // Logout Trigger (Navbar)
  document.querySelector('#nav-logout-btn')?.addEventListener('click', async () => {
    await AuthService.logout();
    authMessage = { text: 'התנתקת מהמערכת בהצלחה.', type: 'info' };
    window.location.hash = '#home';
    renderApp();
  });

  // Home Search & Filter
  const searchInput = document.querySelector('#home-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      homeSearchQuery = e.target.value;
      renderApp();
    });
  }

  const sectorSelect = document.querySelector('#home-sector-select');
  if (sectorSelect) {
    sectorSelect.addEventListener('change', (e) => {
      homeSelectedSector = e.target.value;
      renderApp();
    });
  }

  // Quick Add to Watchlist on Home Cards
  document.querySelectorAll('.add-to-watchlist-quick').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const sym = e.currentTarget.getAttribute('data-symbol');
      const stockToAdd = stocksCatalog.find(s => s.symbol === sym);
      if (stockToAdd) {
        userWatchlist.addStock(stockToAdd);
        alert(`מניית ${sym} נוספה בהצלחה לרשימת המעקב שלך!`);
        renderApp();
      }
    });
  });

  // Stock Details: Watchlist Toggle Button
  document.querySelector('#details-toggle-watchlist-btn')?.addEventListener('click', (e) => {
    const sym = e.currentTarget.getAttribute('data-sym');
    const exists = userWatchlist.items.some(s => s.symbol === sym);
    if (exists) {
      userWatchlist.removeStock(sym);
    } else {
      userWatchlist.addStock(currentDetailStock);
    }
    renderApp();
  });

  // Stock Details: AI Analysis Button
  document.querySelector('#details-run-ai-btn')?.addEventListener('click', async () => {
    isAiDetailsLoading = true;
    renderApp();
    try {
      const uid = currentUser ? currentUser.uid : 'guest';
      const analysis = await aiService.analyzeStockWithAI(currentDetailStock, uid);
      stockAiCache[currentDetailStock.symbol] = analysis;
    } catch (err) {
      stockAiCache[currentDetailStock.symbol] = `שגיאה בניתוח: ${err.message}`;
    } finally {
      isAiDetailsLoading = false;
      renderApp();
    }
  });

  // Dashboard: Quick Add Stock Form
  document.querySelector('#dashboard-add-stock-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.querySelector('#dashboard-stock-ticker');
    const ticker = input?.value.trim().toUpperCase();
    if (ticker) {
      let found = stocksCatalog.find(s => s.symbol === ticker);
      if (!found) {
        try {
          found = await stockApi.getStockData(ticker);
          stocksCatalog.push(found);
        } catch (err) {
          found = new Stock(ticker, `${ticker} Corp`, 150.00, 'General', false);
        }
      }
      userWatchlist.addStock(found);
      renderApp();
    }
  });

  // Dashboard: Remove Stock from Watchlist
  document.querySelectorAll('.remove-from-watchlist-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const sym = e.currentTarget.getAttribute('data-symbol');
      if (sym) {
        userWatchlist.removeStock(sym);
        renderApp();
      }
    });
  });

  // Admin Panel: Toggle isHot status (AdminUser method)
  document.querySelectorAll('.admin-toggle-hot-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const sym = e.currentTarget.getAttribute('data-symbol');
      const targetStock = stocksCatalog.find(s => s.symbol === sym);
      if (targetStock) {
        const adminUid = currentUser ? currentUser.uid : 'admin_default';
        const adminEmail = currentUser ? currentUser.email : 'admin@efistock.com';
        const adminName = currentUser ? currentUser.displayName : 'Admin';
        const admin = new AdminUser(adminUid, adminEmail, adminName, 2);
        admin.updateHotStatus(targetStock, !targetStock.isHot);
        renderApp();
      }
    });
  });

  // Admin: Quick switch to Admin account
  document.querySelector('#admin-switch-to-admin-btn')?.addEventListener('click', async () => {
    await AuthService.signIn('admin@efistock.com', 'admin123');
    window.location.hash = '#admin';
    renderApp();
  });

  // Auth View Handlers
  document.querySelector('#auth-view-tab-signin')?.addEventListener('click', () => {
    authActiveTab = 'signin';
    authMessage = { text: '', type: '' };
    renderApp();
  });

  document.querySelector('#auth-view-tab-signup')?.addEventListener('click', () => {
    authActiveTab = 'signup';
    authMessage = { text: '', type: '' };
    renderApp();
  });

  document.querySelector('#view-signin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.querySelector('#view-signin-email')?.value.trim();
    const password = document.querySelector('#view-signin-password')?.value;
    try {
      await AuthService.signIn(email, password);
      authMessage = { text: 'התחברת בהצלחה!', type: 'success' };
      window.location.hash = '#dashboard';
      renderApp();
    } catch (err) {
      authMessage = { text: err.message, type: 'error' };
      renderApp();
    }
  });

  document.querySelector('#view-signup-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.querySelector('#view-signup-name')?.value.trim();
    const email = document.querySelector('#view-signup-email')?.value.trim();
    const password = document.querySelector('#view-signup-password')?.value;
    try {
      await AuthService.signUp(email, password, name);
      authMessage = { text: 'נרשמת בהצלחה!', type: 'success' };
      window.location.hash = '#dashboard';
      renderApp();
    } catch (err) {
      authMessage = { text: err.message, type: 'error' };
      renderApp();
    }
  });

  document.querySelector('#view-quick-user')?.addEventListener('click', async () => {
    await AuthService.signIn('demo@efistock.com', '123456');
    window.location.hash = '#dashboard';
    renderApp();
  });

  document.querySelector('#view-quick-admin')?.addEventListener('click', async () => {
    await AuthService.signIn('admin@efistock.com', 'admin123');
    window.location.hash = '#admin';
    renderApp();
  });
}

// ==========================================
// Synchronous Instant Boot
// ==========================================

// 1. Listen to routing changes
window.addEventListener('hashchange', parseRoute);

// 2. Render IMMEDIATELY on script execution (No blank screen!)
parseRoute();

// 3. Asynchronously load additional news in the background (Non-blocking)
newsApi.getEconomicNews('stocks market')
  .then(articles => {
    if (articles && articles.length > 0) {
      newsArticles = articles;
      if (currentRoute === 'home') {
        renderApp();
      }
    }
  })
  .catch(err => {
    console.warn('Background news load skipped:', err.message);
  });
