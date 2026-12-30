/**
 * User.js - מחלקת בסיס מופשטת לכל סוגי המשתמשים.
 * נכתב בעזרת כלי AI (Claude).
 */
export class User {
    constructor({ id, email, displayName }, watchlist) {
        if (new.target === User) throw new Error('User היא מחלקה מופשטת. יש ליצור RegisteredUser או AdminUser.');
        this.id = id;
        this.email = email;
        this.displayName = displayName;
        this.watchlist = watchlist; // הכלה: לכל משתמש יש Watchlist
    }

    canManageStocks() { return false; }
}
