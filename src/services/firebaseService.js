/**
 * firebaseService.js
 * ------------------
 * שירות מרכזי לחיבור ל-Firebase Firestore & Authentication.
 * מנהל את קונפיגורציית הענן ומספק פונקציות CRUD עבור 4 האוספים המנורמלים:
 * 1. Users
 * 2. Stocks
 * 3. Watchlists (טבלת קשר N:M)
 * 4. FavoriteNews / AILogs
 */

import { initializeApp, getApps, getApp } from "firebase/app";
import {
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    query,
    where,
    deleteDoc,
    updateDoc,
    serverTimestamp,
    orderBy
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

// קריאת משתני הסביבה (תמיכה מלאה ב-Vite import.meta.env ו-process.env)
const env = (typeof import.meta !== "undefined" && import.meta.env) ? import.meta.env : {};

export const firebaseConfig = {
    apiKey: env.VITE_FIREBASE_API_KEY || env.REACT_APP_FIREBASE_API_KEY || "demo_api_key",
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || env.REACT_APP_FIREBASE_AUTH_DOMAIN || "efistock-demo.firebaseapp.com",
    projectId: env.VITE_FIREBASE_PROJECT_ID || env.REACT_APP_FIREBASE_PROJECT_ID || "efistock-demo",
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || env.REACT_APP_FIREBASE_STORAGE_BUCKET || "efistock-demo.appspot.com",
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
    appId: env.VITE_FIREBASE_APP_ID || env.REACT_APP_FIREBASE_APP_ID || "1:1234567890:web:abcdef"
};

// אתחול האפליקציה (Singleton למניעת כפילויות)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// ייצוא מופע מסד הנתונים ומערכת האימות
export const db = getFirestore(app);
export const auth = getAuth(app);

// שמות האוספים (Collections)
export const COLLECTIONS = {
    USERS: "users",
    STOCKS: "stocks",
    WATCHLISTS: "watchlists",
    AI_LOGS: "aiLogs",
    FAVORITE_NEWS: "favoriteNews"
};

/**
 * מחלקת שירות Firebase המרכזת פעולות CRUD מול ארבעת האוספים
 */
export class FirebaseService {
    // =========================================================================
    // 1. Users Collection CRUD
    // =========================================================================

    /**
     * שמירת או יצירת פרופיל משתמש ב-Firestore
     * @param {Object} userData - { uid, email, displayName, role }
     */
    static async createUserProfile(userData) {
        try {
            const userRef = doc(db, COLLECTIONS.USERS, userData.uid);
            const userPayload = {
                uid: userData.uid,
                email: userData.email,
                displayName: userData.displayName || "",
                role: userData.role || "RegisteredUser",
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
            await setDoc(userRef, userPayload, { merge: true });
            return { success: true, data: userPayload };
        } catch (error) {
            console.warn("[FirebaseService] createUserProfile (Simulated or Offline):", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * שליפת פרופיל משתמש לפי UID
     */
    static async getUserProfile(uid) {
        try {
            const userRef = doc(db, COLLECTIONS.USERS, uid);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                return { success: true, data: userSnap.data() };
            }
            return { success: false, error: "User not found" };
        } catch (error) {
            console.warn("[FirebaseService] getUserProfile:", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * עדכון פרטי משתמש
     */
    static async updateUserProfile(uid, updateFields) {
        try {
            const userRef = doc(db, COLLECTIONS.USERS, uid);
            await updateDoc(userRef, {
                ...updateFields,
                updatedAt: serverTimestamp()
            });
            return { success: true };
        } catch (error) {
            console.warn("[FirebaseService] updateUserProfile:", error.message);
            return { success: false, error: error.message };
        }
    }

    // =========================================================================
    // 2. Stocks Collection CRUD
    // =========================================================================

    /**
     * הוספה או עדכון מניה ב-Firestore
     * @param {Object} stockData - { stockId, ticker, companyName, sector, lastPrice, isHot }
     */
    static async upsertStock(stockData) {
        try {
            const ticker = stockData.ticker || stockData.symbol;
            const stockId = stockData.stockId || `stock_${ticker}`;
            const stockRef = doc(db, COLLECTIONS.STOCKS, ticker);

            const payload = {
                stockId: stockId,
                ticker: ticker,
                companyName: stockData.companyName,
                sector: stockData.sector || "General",
                lastPrice: Number(stockData.lastPrice || stockData.currentPrice || 0),
                isHot: Boolean(stockData.isHot),
                updatedAt: serverTimestamp()
            };

            await setDoc(stockRef, payload, { merge: true });
            return { success: true, data: payload };
        } catch (error) {
            console.warn("[FirebaseService] upsertStock:", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * קבלת כל המניות השמורות בבסיס הנתונים
     */
    static async getAllStocks() {
        try {
            const querySnapshot = await getDocs(collection(db, COLLECTIONS.STOCKS));
            const stocks = [];
            querySnapshot.forEach((docSnap) => {
                stocks.push(docSnap.data());
            });
            return { success: true, data: stocks };
        } catch (error) {
            console.warn("[FirebaseService] getAllStocks:", error.message);
            return { success: false, data: [] };
        }
    }

    /**
     * עדכון מחיר אחרון למניה
     */
    static async updateStockPrice(ticker, newPrice) {
        try {
            const stockRef = doc(db, COLLECTIONS.STOCKS, ticker);
            await updateDoc(stockRef, {
                lastPrice: Number(newPrice),
                updatedAt: serverTimestamp()
            });
            return { success: true };
        } catch (error) {
            console.warn("[FirebaseService] updateStockPrice:", error.message);
            return { success: false, error: error.message };
        }
    }

    // =========================================================================
    // 3. Watchlists Collection (N:M Junction Table) CRUD
    // =========================================================================

    /**
     * הוספת מניה לרשימת המעקב של המשתמש (קשר N:M)
     * @param {string} userId - מזהה המשתמש
     * @param {string} stockId - מזהה המניה (או הטיקר)
     * @param {number} targetPrice - מחיר יעד אופציונלי להתראה
     */
    static async addToWatchlist(userId, stockId, targetPrice = null) {
        try {
            // יצירת מזהה ייחודי לקשר בין המשתמש למניה
            const watchlistId = `wl_${userId}_${stockId}`;
            const watchlistRef = doc(db, COLLECTIONS.WATCHLISTS, watchlistId);

            const payload = {
                watchlistId: watchlistId,
                userId: userId,
                stockId: stockId,
                targetPrice: targetPrice !== null ? Number(targetPrice) : null,
                addedAt: serverTimestamp()
            };

            await setDoc(watchlistRef, payload);
            return { success: true, data: payload };
        } catch (error) {
            console.warn("[FirebaseService] addToWatchlist:", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * הסרת מניה מרשימת המעקב של המשתמש
     */
    static async removeFromWatchlist(userId, stockId) {
        try {
            const watchlistId = `wl_${userId}_${stockId}`;
            const watchlistRef = doc(db, COLLECTIONS.WATCHLISTS, watchlistId);
            await deleteDoc(watchlistRef);
            return { success: true };
        } catch (error) {
            console.warn("[FirebaseService] removeFromWatchlist:", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * שליפת כל המניות שמשתמש ספציפי עוקב אחריהן
     */
    static async getUserWatchlist(userId) {
        try {
            const q = query(
                collection(db, COLLECTIONS.WATCHLISTS),
                where("userId", "==", userId)
            );
            const querySnapshot = await getDocs(q);
            const userWatchlist = [];
            querySnapshot.forEach((docSnap) => {
                userWatchlist.push(docSnap.data());
            });
            return { success: true, data: userWatchlist };
        } catch (error) {
            console.warn("[FirebaseService] getUserWatchlist:", error.message);
            return { success: false, data: [] };
        }
    }

    // =========================================================================
    // 4. FavoriteNews & AILogs Collection CRUD
    // =========================================================================

    /**
     * שמירת היסטוריית שאילתת AI
     * @param {string} userId - מזהה המשתמש שביצע את השאילתה
     * @param {string} prompt - הפרומפט שנשלח ל-AI
     * @param {string} responseText - התשובה שחזרה מה-AI
     */
    static async saveAILog(userId, prompt, responseText) {
        try {
            const logId = `ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
            const logRef = doc(db, COLLECTIONS.AI_LOGS, logId);

            const payload = {
                logId: logId,
                userId: userId,
                articleId: null,
                prompt: prompt,
                response: responseText,
                type: "AI_PROMPT",
                createdAt: serverTimestamp()
            };

            await setDoc(logRef, payload);
            return { success: true, data: payload };
        } catch (error) {
            console.warn("[FirebaseService] saveAILog:", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * שמירת חדשות מועדפות עבור משתמש
     * @param {string} userId - מזהה המשתמש
     * @param {Object} articleData - { articleId, title, url, source }
     */
    static async saveFavoriteNews(userId, articleData) {
        try {
            const logId = `news_${userId}_${articleData.articleId}`;
            const newsRef = doc(db, COLLECTIONS.FAVORITE_NEWS, logId);

            const payload = {
                logId: logId,
                userId: userId,
                articleId: articleData.articleId,
                title: articleData.title || "",
                url: articleData.url || "",
                source: articleData.source || "MarketNews",
                type: "FAVORITE_NEWS",
                createdAt: serverTimestamp()
            };

            await setDoc(newsRef, payload);
            return { success: true, data: payload };
        } catch (error) {
            console.warn("[FirebaseService] saveFavoriteNews:", error.message);
            return { success: false, error: error.message };
        }
    }

    /**
     * שליפת היסטוריית שאילתות ה-AI של משתמש
     */
    static async getUserAILogs(userId) {
        try {
            const q = query(
                collection(db, COLLECTIONS.AI_LOGS),
                where("userId", "==", userId)
            );
            const querySnapshot = await getDocs(q);
            const logs = [];
            querySnapshot.forEach((docSnap) => {
                logs.push(docSnap.data());
            });
            return { success: true, data: logs };
        } catch (error) {
            console.warn("[FirebaseService] getUserAILogs:", error.message);
            return { success: false, data: [] };
        }
    }
}
