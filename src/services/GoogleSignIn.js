/**
 * GoogleSignIn.js - פותח את חלון ההתחברות של Google דרך Firebase ומחזיר אסימון חתום.
 * ערכי Firebase כאן אינם סודיים; השרת הוא שמאמת את האסימון.
 * נכתב בעזרת כלי AI (Claude).
 */
import { initializeApp } from 'firebase/app';
import { browserPopupRedirectResolver, GoogleAuthProvider, initializeAuth, inMemoryPersistence, signInWithPopup } from 'firebase/auth';

const env = import.meta.env;
const auth = initializeAuth(initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID
}), { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver });

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });

const MESSAGES = {
    'auth/popup-closed-by-user': 'חלון ההתחברות נסגר לפני שההתחברות הסתיימה.',
    'auth/popup-blocked': 'הדפדפן חסם את החלון של Google. אפשרו חלונות קופצים ונסו שוב.',
    'auth/unauthorized-domain': 'הכתובת הזו לא מאושרת להתחברות עם Google. צריך להוסיף אותה ב-Firebase, תחת Authorized domains.',
    'auth/network-request-failed': 'אין חיבור ל-Google. בדקו את האינטרנט ונסו שוב.'
};

/** @returns {Promise<string|null>} אסימון, או null אם נלחץ הכפתור שוב והחלון הקודם בוטל */
export async function getGoogleToken() {
    try {
        const { user } = await signInWithPopup(auth, provider);
        return await user.getIdToken();
    } catch (error) {
        if (error.code === 'auth/cancelled-popup-request') return null;
        console.warn('Google sign-in:', error.code);
        throw new Error(MESSAGES[error.code] ?? 'ההתחברות עם Google נכשלה. נסו שוב.');
    }
}
