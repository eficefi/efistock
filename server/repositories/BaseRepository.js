/**
 * BaseRepository.js - מחלקת אב לגישה למסד הנתונים.
 * כל ערך עובר כפרמטר (?) ולא בתוך מחרוזת ה-SQL, וכך נמנעת SQL Injection.
 * נכתב בעזרת כלי AI (Claude).
 */
export class BaseRepository {
    constructor(db) {
        if (new.target === BaseRepository) throw new Error('BaseRepository היא מחלקה מופשטת.');
        this.db = db;
    }

    all(sql, ...params) { return this.db.prepare(sql).all(...params); }
    get(sql, ...params) { return this.db.prepare(sql).get(...params) ?? null; }
    run(sql, ...params) { return this.db.prepare(sql).run(...params); }

    /** מריץ כמה עדכונים כיחידה אחת: או שכולם נשמרים, או שאף אחד לא */
    transaction(work) {
        this.db.exec('BEGIN');
        try {
            const result = work();
            this.db.exec('COMMIT');
            return result;
        } catch (error) {
            this.db.exec('ROLLBACK');
            throw error;
        }
    }
}
