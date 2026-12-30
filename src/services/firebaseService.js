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
    serverTimestamp
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const env = import.meta.env || {};

export const firebaseConfig = {
    apiKey: env.VITE_FIREBASE_API_KEY || "",
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "",
    projectId: env.VITE_FIREBASE_PROJECT_ID || "",
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
    appId: env.VITE_FIREBASE_APP_ID || ""
};

const requiredFirebaseValues = [
    firebaseConfig.apiKey,
    firebaseConfig.authDomain,
    firebaseConfig.projectId,
    firebaseConfig.appId
];

export const isFirebaseConfigured = requiredFirebaseValues.every(
    value => value.trim() && !/^(demo|your_|placeholder|changeme)/i.test(value.trim())
);

const app = isFirebaseConfigured
    ? (getApps().length === 0 ? initializeApp(firebaseConfig) : getApp())
    : null;

export const db = app ? getFirestore(app) : null;
export const auth = app ? getAuth(app) : null;

function requireFirebase() {
    if (!isFirebaseConfigured || !db || !auth) {
        throw new Error("Firebase לא הוגדר. יש להעתיק את .env.example לקובץ .env ולהגדיר את פרטי הפרויקט.");
    }
}

async function hydrateWatchlist(entries) {
    return Promise.all(entries.map(async entry => {
        const stockSnapshot = await getDoc(doc(db, COLLECTIONS.STOCKS, entry.stockId));
        if (!stockSnapshot.exists()) {
            return null;
        }
        return {
            ...stockSnapshot.data(),
            targetPrice: entry.targetPrice ?? null,
            addedAt: entry.addedAt
        };
    })).then(stocks => stocks.filter(Boolean));
}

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
        requireFirebase();
        const userRef = doc(db, COLLECTIONS.USERS, userData.uid);
        const userPayload = {
            uid: userData.uid,
            email: userData.email,
            displayName: userData.displayName || "",
            role: "RegisteredUser",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        await setDoc(userRef, userPayload);
        return userPayload;
    }

    /**
     * שליפת פרופיל משתמש לפי UID
     */
    static async getUserProfile(uid) {
        requireFirebase();
        const userSnap = await getDoc(doc(db, COLLECTIONS.USERS, uid));
        return userSnap.exists() ? userSnap.data() : null;
    }

    /**
     * עדכון פרטי משתמש
     */
    static async updateUserProfile(uid, updateFields) {
        requireFirebase();
        const userRef = doc(db, COLLECTIONS.USERS, uid);
        await updateDoc(userRef, {
            displayName: String(updateFields.displayName || ""),
            updatedAt: serverTimestamp()
        });
    }

    // =========================================================================
    // 2. Stocks Collection CRUD
    // =========================================================================

    /**
     * הוספה או עדכון מניה ב-Firestore
     * @param {Object} stockData - { stockId, ticker, companyName, sector, lastPrice, isHot }
     */
    static async upsertStock(stockData) {
        requireFirebase();
        const ticker = String(stockData.ticker || stockData.symbol || "").trim().toUpperCase();
        if (!/^[A-Z][A-Z0-9.-]{0,9}$/.test(ticker)) {
            throw new Error("סימול המניה אינו תקין.");
        }
        const stockRef = doc(db, COLLECTIONS.STOCKS, ticker);
        const payload = {
            ticker,
            companyName: String(stockData.companyName || ticker),
            sector: String(stockData.sector || "General"),
            lastPrice: Number(stockData.lastPrice ?? stockData.currentPrice ?? 0),
            isHot: Boolean(stockData.isHot),
            priceSource: stockData.priceSource === "api" ? "api" : "sample",
            updatedAt: serverTimestamp()
        };
        if (!Number.isFinite(payload.lastPrice) || payload.lastPrice < 0) {
            throw new Error("מחיר המניה אינו תקין.");
        }
        const existingStock = await getDoc(stockRef);
        if (existingStock.exists()) {
            return existingStock.data();
        }
        await setDoc(stockRef, payload);
        return payload;
    }

    /**
     * קבלת כל המניות השמורות בבסיס הנתונים
     */
    static async getAllStocks() {
        requireFirebase();
        const querySnapshot = await getDocs(collection(db, COLLECTIONS.STOCKS));
        return querySnapshot.docs.map(docSnap => docSnap.data());
    }

    /**
     * עדכון מחיר אחרון למניה
     */
    static async updateStockPrice(ticker, newPrice) {
        requireFirebase();
        const price = Number(newPrice);
        if (!Number.isFinite(price) || price < 0) {
            throw new Error("מחיר המניה אינו תקין.");
        }
        await updateDoc(doc(db, COLLECTIONS.STOCKS, ticker), {
            lastPrice: price,
            updatedAt: serverTimestamp()
        });
    }

    static async updateStockHotStatus(ticker, isHot) {
        requireFirebase();
        await updateDoc(doc(db, COLLECTIONS.STOCKS, ticker), {
            isHot: Boolean(isHot),
            updatedAt: serverTimestamp()
        });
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
    static async addToWatchlist(userId, stockData, targetPrice = null) {
        requireFirebase();
        const ticker = String(stockData.ticker || stockData.symbol || "").trim().toUpperCase();
        if (!userId || !ticker) {
            throw new Error("נדרשים משתמש וסימול מניה כדי לשמור ברשימת המעקב.");
        }
        const watchlistId = `${userId}_${ticker}`;
        const payload = {
            userId,
            stockId: ticker,
            sector: String(stockData.sector || "General"),
            targetPrice: targetPrice === null ? null : Number(targetPrice),
            addedAt: serverTimestamp()
        };
        if (payload.targetPrice !== null && (!Number.isFinite(payload.targetPrice) || payload.targetPrice < 0)) {
            throw new Error("מחיר היעד אינו תקין.");
        }
        await setDoc(doc(db, COLLECTIONS.WATCHLISTS, watchlistId), payload, { merge: true });
        return payload;
    }

    /**
     * הסרת מניה מרשימת המעקב של המשתמש
     */
    static async removeFromWatchlist(userId, stockId) {
        requireFirebase();
        await deleteDoc(doc(db, COLLECTIONS.WATCHLISTS, `${userId}_${stockId}`));
    }

    /**
     * שליפת כל המניות שמשתמש ספציפי עוקב אחריהן
     */
    static async getUserWatchlist(userId) {
        requireFirebase();
        const snapshot = await getDocs(query(
            collection(db, COLLECTIONS.WATCHLISTS),
            where("userId", "==", userId)
        ));
        return hydrateWatchlist(snapshot.docs.map(docSnap => docSnap.data()));
    }

    static async getFilteredWatchlist(userId, sector) {
        requireFirebase();
        const snapshot = await getDocs(query(
            collection(db, COLLECTIONS.WATCHLISTS),
            where("userId", "==", userId),
            where("sector", "==", sector)
        ));
        return hydrateWatchlist(snapshot.docs.map(docSnap => docSnap.data()));
    }

    static async getAllWatchlistEntries() {
        requireFirebase();
        const snapshot = await getDocs(collection(db, COLLECTIONS.WATCHLISTS));
        return snapshot.docs.map(docSnap => docSnap.data());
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
        requireFirebase();
        const logId = `ai_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const payload = {
            logId,
            userId,
            prompt,
            response: responseText,
            type: "AI_PROMPT",
            createdAt: serverTimestamp()
        };
        await setDoc(doc(db, COLLECTIONS.AI_LOGS, logId), payload);
        return payload;
    }

    /**
     * שמירת חדשות מועדפות עבור משתמש
     * @param {string} userId - מזהה המשתמש
     * @param {Object} articleData - { articleId, title, url, source }
     */
    static async saveFavoriteNews(userId, articleData) {
        requireFirebase();
        const articleId = String(articleData.articleId || "");
        if (!userId || !articleId) {
            throw new Error("נדרשים משתמש ומזהה כתבה כדי לשמור כתבה מועדפת.");
        }
        const logId = `news_${userId}_${encodeURIComponent(articleId)}`;
        const payload = {
            logId,
            userId,
            articleId,
            title: String(articleData.title || ""),
            url: String(articleData.url || ""),
            source: String(articleData.source || "MarketNews"),
            type: "FAVORITE_NEWS",
            createdAt: serverTimestamp()
        };
        await setDoc(doc(db, COLLECTIONS.FAVORITE_NEWS, logId), payload);
        return payload;
    }

    /**
     * שליפת היסטוריית שאילתות ה-AI של משתמש
     */
    static async getUserAILogs(userId) {
        requireFirebase();
        const snapshot = await getDocs(query(
            collection(db, COLLECTIONS.AI_LOGS),
            where("userId", "==", userId)
        ));
        return snapshot.docs.map(docSnap => docSnap.data());
    }
}
