/**
 * BaseRepository.js - מחלקת אב לגישה למסד הנתונים. כל הפעולות אסינכרוניות.
 * כל ערך עובר כפרמטר (?) ולא בתוך מחרוזת ה-SQL, וכך נמנעת SQL Injection.
 * נכתב בעזרת כלי AI (Claude).
 */
export class BaseRepository {
    constructor(db) {
        if (new.target === BaseRepository) throw new Error('BaseRepository היא מחלקה מופשטת.');
        this.db = db;
    }

    async all(sql, ...params) { return (await this.run(sql, ...params)).rows.map(row => ({ ...row })); }
    async get(sql, ...params) { return (await this.all(sql, ...params))[0] ?? null; }
    run(sql, ...params) { return this.db.execute({ sql, args: params }); }

    /** אותה פקודה לרשימה של שורות, בפנייה אחת למסד */
    async runMany(sql, rows) {
        if (rows.length) await this.db.batch(rows.map(args => ({ sql, args })));
    }

    /**
     * מריץ כמה עדכונים כיחידה אחת: או שכולם נשמרים, או שאף אחד לא.
     * הפעולה work מקבלת repository מאותו סוג, שעובד בתוך הטרנזקציה.
     */
    async transaction(work) {
        const transaction = await this.db.transaction('write');
        try {
            const result = await work(new this.constructor(transaction));
            await transaction.commit();
            return result;
        } finally {
            transaction.close(); // אם לא היה commit, כל השינויים מתבטלים
        }
    }
}
