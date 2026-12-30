/**
 * BaseController.js - מחלקת אב לכל המסכים.
 * כל מסך יורש ממנה ודורס את load (טעינת נתונים), view (ה-HTML) ו-actions (תגובה ללחיצות).
 * נכתב בעזרת כלי AI (Claude).
 */
export class BaseController {
    constructor(app) {
        if (new.target === BaseController) throw new Error('BaseController היא מחלקה מופשטת.');
        this.app = app;
    }

    get showsAside() { return false; }

    /** פעולות לפי שם: כפתור עם data-action="x" מפעיל את this.actions.x */
    get actions() { return {}; }

    async load() {}
    view() { throw new Error('כל מסך חייב לממש את view.'); }
    afterRender() {}

    /** מחבר את האירועים של המסך לאלמנט הראשי */
    bind(root) {
        const handle = event => {
            const element = event.target.closest('[data-action]');
            const expected = { FORM: 'submit', SELECT: 'change', INPUT: 'input' }[element?.tagName] ?? 'click';
            if (!element || event.type !== expected) return;
            event.preventDefault();
            this.app.attempt(() => this.actions[element.dataset.action]?.(element));
        };
        ['click', 'submit', 'change', 'input'].forEach(type => root.addEventListener(type, handle));
    }
}
