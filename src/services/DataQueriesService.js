/**
 * Queries against persisted Firestore watchlist records.
 */

import { FirebaseService } from "./firebaseService.js";

export class DataQueriesService {
    static async getFilteredWatchlist(userId, sector) {
        if (!userId || !sector) {
            throw new Error("נדרשים מזהה משתמש וסקטור לביצוע שאילתת סינון.");
        }
        if (sector === "ALL") {
            return FirebaseService.getUserWatchlist(userId);
        }
        return FirebaseService.getFilteredWatchlist(userId, sector);
    }

    static async getMostPopularStock() {
        const entries = await FirebaseService.getAllWatchlistEntries();
        const allFrequencies = Object.create(null);
        for (const entry of entries) {
            if (entry.stockId) {
                allFrequencies[entry.stockId] = (allFrequencies[entry.stockId] || 0) + 1;
            }
        }

        const [topStockSymbol = null, totalAdditions = 0] = Object.entries(allFrequencies)
            .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))[0] || [];

        return { topStockSymbol, totalAdditions, allFrequencies };
    }
}
