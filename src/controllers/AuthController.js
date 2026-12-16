/**
 * AuthController.js
 * -----------------
 * בקר לוגיקה עסקית וניהול זרימת נתוני אימות משתמשים (MVC Controller).
 * מקשר בין ממשק המשתמש (Views/Components) לבין שירות האימות (AuthService).
 */

import { AuthService } from '../services/AuthService.js';

export class AuthController {
    constructor() {
        this.currentUser = AuthService.getCurrentUser();
    }

    async handleSignUp(email, password, displayName) {
        if (!email || !password || !displayName) {
            throw new Error('אנא מלא את כל השדות (אימייל, סיסמה ושם מלא)');
        }
        if (password.length < 6) {
            throw new Error('הסיסמה חייבת להכיל לפחות 6 תווים');
        }
        const user = await AuthService.signUp(email, password, displayName);
        this.currentUser = user;
        return user;
    }

    async handleSignIn(email, password) {
        if (!email || !password) {
            throw new Error('אנא הזן כתובת אימייל וסיסמה');
        }
        const userData = await AuthService.signIn(email, password);
        this.currentUser = userData;
        return userData;
    }

    async handleLogout() {
        await AuthService.logout();
        this.currentUser = null;
    }

    getCurrentUser() {
        return this.currentUser || AuthService.getCurrentUser();
    }

    isAuthenticated() {
        return Boolean(this.getCurrentUser());
    }
}

export const authController = new AuthController();
