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
    }

    view() { return renderAuthView({ isSignUp: this.isSignUp }); }

    showTab(isSignUp) {
        this.isSignUp = isSignUp;
        this.app.render();
    }

    get actions() {
        return {
            'tab-signin': () => this.showTab(false),
            'tab-signup': () => this.showTab(true),
            submit: async form => {
                const button = form.querySelector('button');
                button.disabled = true;
                try {
                    const details = Object.fromEntries(new FormData(form));
                    const { user, token } = await ApiService.post(this.isSignUp ? '/auth/signup' : '/auth/login', details);
                    ApiService.setToken(token);
                    await this.app.setUser(user);
                    location.hash = '#dashboard';
                } catch (error) {
                    // לא מציירים מחדש, כדי שמה שהוקלד יישאר בטופס
                    this.app.notify(error.message);
                    button.disabled = false;
                }
            }
        };
    }
}
