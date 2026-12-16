/**
 * User.js
 * מחלקת הבסיס המופשטת (Abstract Class) של כל סוגי המשתמשים במערכת.
 * לא ניתן ליצור מופע ישיר ממנה (תזרוק שגיאה אם ינסו new User).
 */
export class User {
    constructor(uid, email, displayName) {
        if (this.constructor === User) {
            throw new Error("Cannot instantiate abstract class User directly.");
        }
        this.uid = uid;
        this.email = email;
        this.displayName = displayName;
    }

    getRole() {
        return "BaseUser";
    }
}
