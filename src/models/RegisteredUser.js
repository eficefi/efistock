import { User } from './User.js';

/**
 * RegisteredUser.js
 * מחלקה יורשת (Inheritance) המייצגת משתמש רשום במערכת.
 * כוללת הכלה (Composition) של אובייקט מסוג Watchlist.
 */
export class RegisteredUser extends User {
    constructor(uid, email, displayName, watchlist) {
        super(uid, email, displayName);
        this.watchlist = watchlist; // אובייקט מסוג Watchlist (עקרון ההכלה - Composition)
        this.favoriteNews = [];
    }

    getRole() {
        return "RegisteredUser";
    }

    addStockToWatchlist(stock) {
        if (this.watchlist && typeof this.watchlist.addStock === 'function') {
            this.watchlist.addStock(stock);
        }
    }

    async askAI(prompt, aiService) {
        return await aiService.answerUserQuery(prompt, this.uid);
    }
}
