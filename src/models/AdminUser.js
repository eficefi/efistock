import { User } from './User.js';

/**
 * AdminUser.js
 * מחלקה יורשת (Inheritance) המייצגת משתמש מנהל מערכת.
 * כוללת שדות והרשאות ניהוליות ייחודיות כגון עדכון סטטוס מניות חמות.
 */
export class AdminUser extends User {
    constructor(uid, email, displayName, adminLevel = 1) {
        super(uid, email, displayName);
        this.adminLevel = adminLevel;
    }

    getRole() {
        return "AdminUser";
    }

    updateHotStatus(stock, isHotStatus) {
        if (stock) {
            stock.isHot = isHotStatus;
        }
    }
}
