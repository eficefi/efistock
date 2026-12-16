/**
 * WatchlistController.js
 * -----------------------
 * בקר לוגיקה עסקית לניהול רשימות מעקב, הפעלת שאילתות סינון מורכבות,
 * והרצת אלגוריתמי אגרגציה סטטיסטיים על גבי בסיס הנתונים.
 */

import { DataQueriesService } from '../services/DataQueriesService.js';
import { FirebaseService } from '../services/firebaseService.js';

export class WatchlistController {
    
    /**
     * הרצת שאילתת סינון מורכבת לפי משתמש וסקטור
     */
    async fetchFilteredWatchlist(userId, sector) {
        if (!userId || !sector) {
            throw new Error('נדרש מזהה משתמש וסקטור לביצוע שאילתת סינון');
        }
        return await DataQueriesService.getFilteredWatchlist(userId, sector);
    }

    /**
     * הרצת אלגוריתם אגרגציה לאיתור המניה הפופולרית ביותר
     */
    async computeMostPopularStock() {
        return await DataQueriesService.getMostPopularStock();
    }

    /**
     * זריעת נתוני בדיקה מורכבים ב-Firestore
     */
    async seedTestData() {
        return await DataQueriesService.seedWatchlistTestData();
    }
}

export const watchlistController = new WatchlistController();
