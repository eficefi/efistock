/**
 * AuthController.js - הרשמה והתחברות.
 * נכתב בעזרת כלי AI (Claude).
 */
import { BaseController } from './BaseController.js';
import { renderAuthView } from '../views/AuthView.js';
import { ApiService } from '../services/ApiService.js';

export class AuthController extends BaseController {
    async load() {
        this.isSignUp = false;
        // נטען מראש, כי דפדפנים חוסמים חלון שלא נפתח מיד אחרי הלחיצה
        this.google = import('../services/GoogleSignIn.js');
        this.google.catch(() => {}); // אם הטעינה נכשלה, השגיאה תוצג בלחיצה
    }

    view() { return renderAuthView({ isSignUp: this.isSignUp }); }

    showTab(isSignUp) {
        this.isSignUp = isSignUp;
        this.app.render();
    }

    async finish({ user, token }) {
        ApiService.setToken(token);
        await this.app.setUser(user);
        location.hash = '#dashboard';
    }

    async signInWithGoogle() {
        const { getGoogleToken } = await this.google.catch(() => { throw new Error('ההתחברות עם Google לא נטענה. רעננו את הדף.'); });
        const idToken = await getGoogleToken();
        if (idToken) await this.finish(await ApiService.post('/auth/google', { idToken }));
    }

    get actions() {
        return {
            'tab-signin': () => this.showTab(false),
            'tab-signup': () => this.showTab(true),
            google: () => this.app.attempt(() => this.signInWithGoogle()),
            submit: async form => {
                const button = form.querySelector('button');
                button.disabled = true;
                try {
                    const details = Object.fromEntries(new FormData(form));
                    await this.finish(await ApiService.post(this.isSignUp ? '/auth/signup' : '/auth/login', details));
                } catch (error) {
                    // לא מציירים מחדש, כדי שמה שהוקלד יישאר בטופס
                    this.app.notify(error.message);
                    button.disabled = false;
                }
            }
        };
    }
}
