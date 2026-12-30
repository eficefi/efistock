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

import { Stock, Watchlist } from './models/index.js';
import { 
  FirebaseService, 
  AuthService, 
  StockApiService, 
  NewsApiService, 
  AIService 
} from './services/index.js';
import { isFirebaseConfigured } from './services/firebaseService.js';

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
import { watchlistController } from './controllers/WatchlistController.js';
import { escapeHtml } from './utils/html.js';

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
let userWatchlist = new Watchlist('wl_guest', 'guest');
let watchlistError = '';
let watchlistSector = 'ALL';
let filteredWatchlistItems = null;

let newsArticles = [];
let newsMessage = 'מגדירים את שירות החדשות...';

// 4. View & Route State
let currentRoute = 'home';
let selectedDetailSymbol = 'NVDA';
let homeSearchQuery = '';
let homeSelectedSector = 'ALL';
let authActiveTab = 'signin';
let authMessage = { text: '', type: '' };

const stockAiCache = {};
const stockHistoryCache = new Map();
const stockHistoryErrors = new Map();
const stockHistoryRequests = new Set();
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
    const chartMessage = stockHistoryCache.has(currentDetailStock.symbol)
      ? (stockHistoryCache.get(currentDetailStock.symbol).length ? '' : stockHistoryErrors.get(currentDetailStock.symbol) || 'אין נתונים היסטוריים להצגה.')
      : 'טוען נתוני מחירים היסטוריים...';

    if (currentChartInstance) {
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
          isInWatchlist,
          chartMessage
        );
        break;

      case 'dashboard':
        viewHtml = renderPersonalDashboardView(
          currentUser,
          userWatchlist,
          watchlistError,
          watchlistSector,
          filteredWatchlistItems
        );
        break;

      case 'admin':
        viewHtml = renderAdminPanelView(currentUser, stocksCatalog);
        break;

      case 'auth':
        viewHtml = renderAuthView(authActiveTab, authMessage, isFirebaseConfigured);
        break;

      case 'home':
      default:
        viewHtml = renderHomeView(
          stocksCatalog, 
          newsArticles, 
          homeSearchQuery, 
          homeSelectedSector,
          newsMessage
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
      const history = stockHistoryCache.get(currentDetailStock.symbol);
      const canvas = document.querySelector('#stock-details-canvas');
      if (canvas && history?.length) {
        try {
          currentChartInstance = new StockChart(canvas);
          currentChartInstance.render(currentDetailStock.symbol, history);
        } catch (chartErr) {
          console.warn('Chart render warning:', chartErr);
        }
      }
      if (!stockHistoryCache.has(currentDetailStock.symbol) && !stockHistoryRequests.has(currentDetailStock.symbol)) {
        const requestedSymbol = currentDetailStock.symbol;
        stockHistoryRequests.add(requestedSymbol);
        stockApi.getHistoricalPrices(requestedSymbol)
          .then(historyData => stockHistoryCache.set(requestedSymbol, historyData))
          .catch(error => {
            stockHistoryCache.set(requestedSymbol, []);
            stockHistoryErrors.set(requestedSymbol, `לא ניתן לטעון היסטוריית מחירים: ${error.message}`);
          })
          .finally(() => {
            stockHistoryRequests.delete(requestedSymbol);
            if (currentRoute === 'details' && selectedDetailSymbol === requestedSymbol) {
              renderApp();
            }
          });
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
        <p style="color: var(--text-muted);">${escapeHtml(renderError.message)}</p>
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
    try {
      await AuthService.logout();
      userWatchlist = new Watchlist('wl_guest', 'guest');
      watchlistError = '';
      window.location.hash = '#home';
      renderApp();
    } catch (error) {
      window.alert(`ההתנתקות נכשלה: ${error.message}`);
    }
  });

  // Home Search & Filter
  const searchInput = document.querySelector('#home-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const cursorPosition = e.currentTarget.selectionStart;
      homeSearchQuery = e.target.value;
      renderApp();
      const nextInput = document.querySelector('#home-search-input');
      nextInput?.focus();
      if (nextInput && cursorPosition !== null) {
        nextInput.setSelectionRange(cursorPosition, cursorPosition);
      }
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
    btn.addEventListener('click', async (e) => {
      const sym = e.currentTarget.getAttribute('data-symbol');
      const stockToAdd = stocksCatalog.find(s => s.symbol === sym);
      if (stockToAdd) {
        if (!currentUser) {
          window.location.hash = '#auth';
          return;
        }
        try {
          await FirebaseService.upsertStock({
            symbol: stockToAdd.symbol,
            companyName: stockToAdd.companyName,
            sector: stockToAdd.sector,
            currentPrice: stockToAdd.currentPrice,
            priceSource: stockToAdd.priceSource
          });
          await FirebaseService.addToWatchlist(currentUser.uid, stockToAdd);
          userWatchlist.addStock(stockToAdd);
          watchlistError = '';
          watchlistSector = 'ALL';
          filteredWatchlistItems = null;
          renderApp();
        } catch (error) {
          window.alert(`לא ניתן לשמור את המניה: ${error.message}`);
        }
      }
    });
  });

  // Stock Details: Watchlist Toggle Button
  document.querySelector('#details-toggle-watchlist-btn')?.addEventListener('click', async (e) => {
    const sym = e.currentTarget.getAttribute('data-sym');
    const exists = userWatchlist.items.some(s => s.symbol === sym);
    if (!currentUser) {
      window.location.hash = '#auth';
      return;
    }
    try {
      if (exists) {
        await FirebaseService.removeFromWatchlist(currentUser.uid, sym);
        userWatchlist.removeStock(sym);
      } else {
        await FirebaseService.upsertStock({
          symbol: currentDetailStock.symbol,
          companyName: currentDetailStock.companyName,
          sector: currentDetailStock.sector,
          currentPrice: currentDetailStock.currentPrice,
          priceSource: currentDetailStock.priceSource
        });
        await FirebaseService.addToWatchlist(currentUser.uid, currentDetailStock);
        userWatchlist.addStock(currentDetailStock);
      }
      watchlistError = '';
      watchlistSector = 'ALL';
      filteredWatchlistItems = null;
      renderApp();
    } catch (error) {
      window.alert(`לא ניתן לעדכן את רשימת המעקב: ${error.message}`);
    }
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
    if (!currentUser) {
      window.location.hash = '#auth';
      return;
    }
    const input = document.querySelector('#dashboard-stock-ticker');
    const ticker = input?.value.trim().toUpperCase();
    if (ticker) {
      let found = stocksCatalog.find(s => s.symbol === ticker);
      if (!found) {
        try {
          found = await stockApi.getStockData(ticker);
          stocksCatalog.push(found);
        } catch (err) {
          window.alert(`לא ניתן לקבל נתונים עבור ${ticker}: ${err.message}`);
          return;
        }
      }
      try {
        await FirebaseService.upsertStock({
          symbol: found.symbol,
          companyName: found.companyName,
          sector: found.sector,
          currentPrice: found.currentPrice,
          priceSource: found.priceSource
        });
        await FirebaseService.addToWatchlist(currentUser.uid, found);
        userWatchlist.addStock(found);
        watchlistError = '';
        watchlistSector = 'ALL';
        filteredWatchlistItems = null;
        renderApp();
      } catch (error) {
        window.alert(`לא ניתן לשמור את המניה: ${error.message}`);
      }
    }
  });

  // Dashboard: Remove Stock from Watchlist
  document.querySelectorAll('.remove-from-watchlist-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const sym = e.currentTarget.getAttribute('data-symbol');
      if (sym && currentUser) {
        try {
          await FirebaseService.removeFromWatchlist(currentUser.uid, sym);
          userWatchlist.removeStock(sym);
          watchlistError = '';
          watchlistSector = 'ALL';
          filteredWatchlistItems = null;
          renderApp();
        } catch (error) {
          window.alert(`לא ניתן להסיר את המניה: ${error.message}`);
        }
      } else if (!currentUser) {
        window.location.hash = '#auth';
      }
    });
  });

  document.querySelector('#dashboard-sector-select')?.addEventListener('change', async (event) => {
    if (!currentUser) {
      window.location.hash = '#auth';
      return;
    }
    watchlistSector = event.currentTarget.value;
    try {
      const records = await watchlistController.fetchFilteredWatchlist(currentUser.uid, watchlistSector);
      filteredWatchlistItems = records.map(stock => new Stock(
        stock.ticker,
        stock.companyName,
        stock.lastPrice,
        stock.sector,
        stock.isHot,
        stock.changePercent,
        stock.priceSource
      ));
      watchlistError = '';
    } catch (error) {
      filteredWatchlistItems = [];
      watchlistError = `סינון רשימת המעקב נכשל: ${error.message}`;
    }
    renderApp();
  });

  // Admin Panel: Toggle isHot status (AdminUser method)
  document.querySelectorAll('.admin-toggle-hot-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      if (!currentUser || currentUser.role !== 'AdminUser') {
        window.location.hash = currentUser ? '#home' : '#auth';
        return;
      }
      const sym = e.currentTarget.getAttribute('data-symbol');
      const targetStock = stocksCatalog.find(s => s.symbol === sym);
      if (targetStock) {
        const previousStatus = targetStock.isHot;
        currentUser.updateHotStatus(targetStock, !previousStatus);
        try {
          await FirebaseService.upsertStock({
            symbol: targetStock.symbol,
            companyName: targetStock.companyName,
            sector: targetStock.sector,
            currentPrice: targetStock.currentPrice,
            isHot: targetStock.isHot,
            priceSource: targetStock.priceSource
          });
          await FirebaseService.updateStockHotStatus(sym, targetStock.isHot);
          renderApp();
        } catch (error) {
          targetStock.isHot = previousStatus;
          window.alert(`עדכון המניה נכשל: ${error.message}`);
        }
      }
    });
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
      currentUser = await AuthService.signIn(email, password);
      await loadUserWatchlist(currentUser);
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
      currentUser = await AuthService.signUp(email, password, name);
      await loadUserWatchlist(currentUser);
      authMessage = { text: 'נרשמת בהצלחה!', type: 'success' };
      window.location.hash = '#dashboard';
      renderApp();
    } catch (err) {
      authMessage = { text: err.message, type: 'error' };
      renderApp();
    }
  });

}

async function loadUserWatchlist(user) {
  userWatchlist = new Watchlist(user ? `wl_${user.uid}` : 'wl_guest', user?.uid || 'guest');
  watchlistError = '';
  watchlistSector = 'ALL';
  filteredWatchlistItems = null;
  if (!user || !isFirebaseConfigured) {
    return;
  }

  try {
    const persistedStocks = await FirebaseService.getAllStocks();
    const persistedSymbols = new Set(persistedStocks.map(stock => stock.ticker));
    const mergedStocks = persistedStocks.map(stock => new Stock(
      stock.ticker,
      stock.companyName,
      stock.lastPrice,
      stock.sector,
      stock.isHot,
      stock.changePercent,
      stock.priceSource
    ));
    stocksCatalog
      .filter(stock => !persistedSymbols.has(stock.symbol))
      .forEach(stock => mergedStocks.push(stock));
    stocksCatalog.splice(0, stocksCatalog.length, ...mergedStocks);
  } catch (error) {
    watchlistError = `טעינת קטלוג המניות נכשלה: ${error.message}`;
  }

  try {
    const stocks = await FirebaseService.getUserWatchlist(user.uid);
    stocks.forEach(stock => userWatchlist.addStock(new Stock(
      stock.ticker,
      stock.companyName,
      stock.lastPrice,
      stock.sector,
      stock.isHot,
      stock.changePercent,
      stock.priceSource
    )));
  } catch (error) {
    watchlistError = `טעינת רשימת המעקב נכשלה: ${error.message}`;
  }
}

// ==========================================
// Synchronous Instant Boot
// ==========================================

// 1. Listen to routing changes
window.addEventListener('hashchange', parseRoute);

// 2. Render IMMEDIATELY on script execution (No blank screen!)
parseRoute();

AuthService.onAuthChange(user => {
  currentUser = user;
  void loadUserWatchlist(user).then(renderApp);
}, error => {
  authMessage = { text: `טעינת המשתמש נכשלה: ${error.message}`, type: 'error' };
  renderApp();
});

// 3. Asynchronously load additional news in the background (Non-blocking)
newsApi.getEconomicNews('stocks market')
  .then(articles => {
    newsArticles = articles;
    newsMessage = articles.length ? '' : 'לא נמצאו חדשות זמינות.';
    if (currentRoute === 'home') {
      renderApp();
    }
  })
  .catch(err => {
    newsArticles = [];
    newsMessage = `לא ניתן לטעון חדשות: ${err.message}`;
    if (currentRoute === 'home') {
      renderApp();
    }
  });
