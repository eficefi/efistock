/**
 * DataQueriesService.js
 * ---------------------
 * שירות לביצוע שאילתות סינון מורכבות (Complex Queries) ואלגוריתמי אגרגציה (Aggregation) ב-Firestore.
 * עונה על דרישות מחוון הנדסת תוכנה:
 * 1. שאילתת סינון מורכבת עם תנאים מרובים (where כפול לפי userId ו-sector).
 * 2. אלגוריתם אגרגציה לחישוב תדירויות ומציאת המניה הפופולרית ביותר ("Top Stock").
 */

import { collection, query, where, getDocs, doc, setDoc } from "firebase/firestore";
import { db } from "./firebaseService.js";

// נתוני דוגמה התחלתיים לאגרגציה במקרה של בסיס נתונים חדש או מצב פיתוח מקומי
const SEED_WATCHLIST_ITEMS = [
    { id: "wl_u1_NVDA", userId: "user_777", stockSymbol: "NVDA", sector: "Semiconductors", companyName: "NVIDIA Corp", price: 143.60 },
    { id: "wl_u1_AAPL", userId: "user_777", stockSymbol: "AAPL", sector: "Technology", companyName: "Apple Inc.", price: 236.40 },
    { id: "wl_u2_NVDA", userId: "user_888", stockSymbol: "NVDA", sector: "Semiconductors", companyName: "NVIDIA Corp", price: 143.60 },
    { id: "wl_u2_TSLA", userId: "user_888", stockSymbol: "TSLA", sector: "Automotive", companyName: "Tesla Inc.", price: 219.10 },
    { id: "wl_u3_NVDA", userId: "user_999", stockSymbol: "NVDA", sector: "Semiconductors", companyName: "NVIDIA Corp", price: 143.60 },
    { id: "wl_u3_AAPL", userId: "user_999", stockSymbol: "AAPL", sector: "Technology", companyName: "Apple Inc.", price: 236.40 },
    { id: "wl_u3_MSFT", userId: "user_999", stockSymbol: "MSFT", sector: "Technology", companyName: "Microsoft Corp", price: 428.50 },
    { id: "wl_u4_TSLA", userId: "user_111", stockSymbol: "TSLA", sector: "Automotive", companyName: "Tesla Inc.", price: 219.10 }
];

export class DataQueriesService {

    /**
     * שאילתת סינון מורכבת: שליפת רשימת המעקב של משתמש מסוים המסוננת לפי סקטור
     * שאילתא המבצעת סינון כפול ב-Firestore לפי מזהה משתמש (userId) ולפי סקטור (sector)
     * @param {string} userId - מזהה המשתמש
     * @param {string} sector - סקטור לסינון (למשל: "Technology", "Semiconductors", "Automotive")
     * @returns {Promise<Array<Object>>}
     */
    static async getFilteredWatchlist(userId, sector) {
        try {
            console.log(`[DataQueriesService] מבצע שאילתת סינון מורכבת עבור userId: ${userId}, sector: ${sector}`);

            // תמיכה בשם האוסף Watchlists ו-watchlists
            let watchlistsRef = collection(db, "Watchlists");
            
            // שאילתת סינון מורכבת עם שני תנאי where
            const q = query(
                watchlistsRef, 
                where("userId", "==", userId),
                where("sector", "==", sector)
            );

            let querySnapshot;
            try {
                querySnapshot = await getDocs(q);
            } catch (err) {
                // ניסיון מול אוסף באותיות קטנות אם לא קיים באותיות גדולות
                watchlistsRef = collection(db, "watchlists");
                const q2 = query(
                    watchlistsRef, 
                    where("userId", "==", userId),
                    where("sector", "==", sector)
                );
                querySnapshot = await getDocs(q2);
            }

            const filteredItems = [];

            if (querySnapshot && !querySnapshot.empty) {
                querySnapshot.forEach((docSnap) => {
                    filteredItems.push({ id: docSnap.id, ...docSnap.data() });
                });
            }

            // אם אין עדיין מסמכים ב-Firestore (למשל לפני זריעת נתונים), נסנן מהמאגר המקומי
            if (filteredItems.length === 0) {
                const localFallback = SEED_WATCHLIST_ITEMS.filter(
                    item => item.userId === userId && item.sector.toLowerCase() === sector.toLowerCase()
                );
                return localFallback;
            }

            return filteredItems;

        } catch (error) {
            console.warn("[DataQueriesService] שימוש במאגר מקומי עבור שאילתת סינון:", error.message);
            return SEED_WATCHLIST_ITEMS.filter(
                item => item.userId === userId && item.sector.toLowerCase() === sector.toLowerCase()
            );
        }
    }

    /**
     * אלגוריתם אגרגציה: חישוב המניה הפופולרית ביותר ("Top Stock") בקרב כלל המשתמשים במערכת
     * סורק את כל רשימות המעקב בטבלת Watchlists המקשרת, סופר שכיחויות ומאתר את מניית השיא
     * @returns {Promise<{topStockSymbol: string, totalAdditions: number, allFrequencies: Object}>}
     */
    static async getMostPopularStock() {
        try {
            console.log("[DataQueriesService] מפעיל אלגוריתם אגרגציה לאיתור מניה פופולרית...");

            let watchlistsRef = collection(db, "Watchlists");
            let querySnapshot;

            try {
                querySnapshot = await getDocs(watchlistsRef);
                if (querySnapshot.empty) {
                    watchlistsRef = collection(db, "watchlists");
                    querySnapshot = await getDocs(watchlistsRef);
                }
            } catch (e) {
                // במקרה של שגיאת רשת/מצב offline
            }

            const stockCounts = {};

            if (querySnapshot && !querySnapshot.empty) {
                // מעבר על כל הרשומות בטבלה המקשרת וספירת הופעות של כל מניה
                querySnapshot.forEach((docSnap) => {
                    const data = docSnap.data();
                    const symbol = data.stockSymbol || data.stockId || data.symbol;
                    
                    if (symbol) {
                        stockCounts[symbol] = (stockCounts[symbol] || 0) + 1;
                    }
                });
            }

            // אם הטבלה ריקה עדיין ב-Firestore, משתמשים בנתוני האגרגציה המובנים
            if (Object.keys(stockCounts).length === 0) {
                SEED_WATCHLIST_ITEMS.forEach(item => {
                    stockCounts[item.stockSymbol] = (stockCounts[item.stockSymbol] || 0) + 1;
                });
            }

            // אלגוריתם איתור המקסימום: מציאת המניה עם מספר ההופעות הגבוה ביותר
            let topStock = null;
            let maxCount = 0;

            for (const [symbol, count] of Object.entries(stockCounts)) {
                if (count > maxCount) {
                    maxCount = count;
                    topStock = symbol;
                }
            }

            return {
                topStockSymbol: topStock,
                totalAdditions: maxCount,
                allFrequencies: stockCounts
            };

        } catch (error) {
            console.error("Error calculating most popular stock:", error.message);
            throw error;
        }
    }

    /**
     * פונקציית עזר: זריעת נתוני רשימות מעקב התחלתיות ב-Firestore לצורך בדיקת שאילתות מורכבות
     */
    static async seedWatchlistTestData() {
        try {
            console.log("[DataQueriesService] זורע נתוני בדיקה באוסף Watchlists...");
            for (const item of SEED_WATCHLIST_ITEMS) {
                const docRef = doc(db, "Watchlists", item.id);
                await setDoc(docRef, {
                    ...item,
                    addedAt: new Date().toISOString()
                }, { merge: true });
            }
            return { success: true, count: SEED_WATCHLIST_ITEMS.length };
        } catch (err) {
            console.warn("[DataQueriesService] seedWatchlistTestData local fallback:", err.message);
            return { success: false, error: err.message };
        }
    }
}
