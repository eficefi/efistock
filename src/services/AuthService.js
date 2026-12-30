/**
 * Firebase Authentication and the user's public Firestore profile.
 */

import {
    createUserWithEmailAndPassword,
    deleteUser,
    getIdTokenResult,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
} from "firebase/auth";
import { auth, FirebaseService, isFirebaseConfigured } from "./firebaseService.js";
import { AdminUser } from "../models/AdminUser.js";
import { RegisteredUser } from "../models/RegisteredUser.js";

function createUserModel(firebaseUser, profile, claims = {}) {
    const displayName = profile?.displayName || firebaseUser.displayName || "";
    const user = claims.admin === true
        ? new AdminUser(firebaseUser.uid, firebaseUser.email || "", displayName)
        : new RegisteredUser(firebaseUser.uid, firebaseUser.email || "", displayName, null);
    user.role = user.getRole();
    return user;
}

export class AuthService {
    static currentUser = null;

    static requireFirebase() {
        if (!isFirebaseConfigured || !auth) {
            throw new Error("שירות ההתחברות אינו מוגדר. יש להגדיר פרטי Firebase בקובץ .env.");
        }
    }

    static async resolveSession(firebaseUser) {
        const profile = await FirebaseService.getUserProfile(firebaseUser.uid);
        if (!profile) {
            await FirebaseService.createUserProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || ""
            });
        }

        const token = await getIdTokenResult(firebaseUser);
        const sessionUser = createUserModel(firebaseUser, profile, token.claims);
        this.currentUser = sessionUser;
        return sessionUser;
    }

    static async signUp(email, password, displayName) {
        this.requireFirebase();
        const normalizedEmail = String(email || "").trim().toLowerCase();
        const normalizedName = String(displayName || "").trim();
        if (!normalizedEmail || !normalizedName || !password) {
            throw new Error("יש למלא שם, אימייל וסיסמה.");
        }
        if (password.length < 6) {
            throw new Error("הסיסמה חייבת להכיל לפחות 6 תווים.");
        }

        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        try {
            await updateProfile(credential.user, { displayName: normalizedName });
            await FirebaseService.createUserProfile({
                uid: credential.user.uid,
                email: normalizedEmail,
                displayName: normalizedName
            });
            return await this.resolveSession(credential.user);
        } catch (error) {
            try {
                await deleteUser(credential.user);
            } catch (rollbackError) {
                throw new Error(`החשבון נוצר אך לא ניתן לשמור את פרופיל המשתמש או לבטל את ההרשמה: ${rollbackError.message}`);
            }
            throw error;
        }
    }

    static async signIn(email, password) {
        this.requireFirebase();
        const normalizedEmail = String(email || "").trim().toLowerCase();
        if (!normalizedEmail || !password) {
            throw new Error("יש להזין אימייל וסיסמה.");
        }

        const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
        return this.resolveSession(credential.user);
    }

    static async logout() {
        this.requireFirebase();
        await signOut(auth);
        this.currentUser = null;
    }

    static getCurrentUser() {
        return this.currentUser;
    }

    static onAuthChange(callback, onError = () => {}) {
        if (!isFirebaseConfigured || !auth) {
            this.currentUser = null;
            callback(null);
            return () => {};
        }

        return onAuthStateChanged(auth, async firebaseUser => {
            if (!firebaseUser) {
                this.currentUser = null;
                callback(null);
                return;
            }

            try {
                callback(await this.resolveSession(firebaseUser));
            } catch (error) {
                this.currentUser = createUserModel(firebaseUser, null);
                onError(error);
                callback(this.currentUser);
            }
        }, onError);
    }
}
