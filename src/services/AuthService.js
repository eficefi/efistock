/**
 * AuthService.js
 * --------------
 * שירות ניהול אימות משתמשים, סשן מאובטח וסנכרון מלא מול Firestore DB.
 * תומך בהרשמה (Sign Up), התחברות (Sign In), התנתקות (Logout),
 * ומעקב אחר מצב האימות של המשתמש בזמן אמת.
 */

import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebaseService.js";
import { RegisteredUser } from "../models/RegisteredUser.js";
import { AdminUser } from "../models/AdminUser.js";

// מפתח מקומי לשמירת סשן מקומי (למצב פיתוח/סימולציה)
const LOCAL_SESSION_KEY = "efistock_current_user";
const LOCAL_USERS_DB_KEY = "efistock_registered_users";

export class AuthService {
    
    /**
     * הרשמת משתמש חדש למערכת
     * @param {string} email 
     * @param {string} password 
     * @param {string} displayName 
     * @returns {Promise<RegisteredUser>}
     */
    static async signUp(email, password, displayName) {
        try {
            console.log(`[AuthService] מתחיל תהליך הרשמה עבור: ${email}`);

            let uid = "";
            let userInstance = null;

            // בדיקה האם מוגדר מפתח Firebase תקין
            const isPlaceholderKey = !auth?.config?.apiKey || auth.config.apiKey.includes("your_firebase") || auth.config.apiKey === "demo_api_key";

            if (!isPlaceholderKey) {
                // 1. יצירת משתמש במערכת האימות של Firebase Auth
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;
                uid = user.uid;

                // 2. יצירת אובייקט הנתונים לשמירה באוסף Users ב-Firestore
                const userData = {
                    uid: user.uid,
                    email: email,
                    displayName: displayName,
                    role: "RegisteredUser", // תפקיד ברירת מחדל
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                // 3. שמירת המסמך בבסיס הנתונים תחת המפתח uid (באוסף Users וגם users לתאימות)
                await setDoc(doc(db, "Users", user.uid), userData);
                await setDoc(doc(db, "users", user.uid), userData);

                userInstance = new RegisteredUser(user.uid, email, displayName, null);
            } else {
                // מצב סימולציה מקומי (מאפשר בדיקה מיידית בדפדפן ללא צורך בהגדרת פרויקט Firebase פעיל כרגע)
                console.info("[AuthService] מצב סביבת פיתוח מקומית (Local Dev Simulation)");
                uid = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
                
                const simulatedUserData = {
                    uid: uid,
                    email: email,
                    displayName: displayName,
                    password: password, // נשמר מקומית לפיתוח בלבד
                    role: "RegisteredUser",
                    createdAt: new Date().toISOString()
                };

                // שמירה במאגר המשתמשים המקומי של הדפדפן
                const existingUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_DB_KEY) || "[]");
                existingUsers.push(simulatedUserData);
                localStorage.setItem(LOCAL_USERS_DB_KEY, JSON.stringify(existingUsers));

                userInstance = new RegisteredUser(uid, email, displayName, null);
            }

            // שמירת סשן משתמש פעיל
            localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify({
                uid: userInstance.uid,
                email: userInstance.email,
                displayName: userInstance.displayName,
                role: userInstance.getRole()
            }));

            // 4. החזרת מופע (Instance) מתוך מחלקת ה-OOP שבנינו בשלב 2
            return userInstance;

        } catch (error) {
            console.error("Error during sign up:", error.message);
            throw error;
        }
    }

    /**
     * התחברות משתמש קיים
     * @param {string} email 
     * @param {string} password 
     * @returns {Promise<Object>}
     */
    static async signIn(email, password) {
        try {
            console.log(`[AuthService] מבצע התחברות עבור: ${email}`);

            const isPlaceholderKey = !auth?.config?.apiKey || auth.config.apiKey.includes("your_firebase") || auth.config.apiKey === "demo_api_key";

            if (!isPlaceholderKey) {
                // 1. אימות מול Firebase Auth
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                // 2. שליפת פרטי המשתמש ותפקידו (Role) מתוך Firestore
                let userDocRef = doc(db, "Users", user.uid);
                let userDocSnap = await getDoc(userDocRef);

                if (!userDocSnap.exists()) {
                    userDocRef = doc(db, "users", user.uid);
                    userDocSnap = await getDoc(userDocRef);
                }

                if (userDocSnap.exists()) {
                    const userData = userDocSnap.data();
                    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(userData));
                    return userData;
                } else {
                    throw new Error("User record not found in database.");
                }
            } else {
                // מצב סימולציה מקומי
                const existingUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_DB_KEY) || "[]");
                const matchedUser = existingUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

                if (matchedUser) {
                    if (matchedUser.password && matchedUser.password !== password) {
                        throw new Error("סיסמה שגויה. אנא נסה שוב.");
                    }
                    const sessionData = {
                        uid: matchedUser.uid,
                        email: matchedUser.email,
                        displayName: matchedUser.displayName,
                        role: matchedUser.role || "RegisteredUser"
                    };
                    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(sessionData));
                    return sessionData;
                } else {
                    // בדיקת ברירת מחדל לפיתוח
                    if (email === "demo@efistock.com" || email === "admin@efistock.com") {
                        const defaultUser = {
                            uid: "usr_demo_101",
                            email: email,
                            displayName: email.includes("admin") ? "אפי מנהל מערכת" : "משתמש לדוגמה",
                            role: email.includes("admin") ? "AdminUser" : "RegisteredUser"
                        };
                        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(defaultUser));
                        return defaultUser;
                    }
                    throw new Error("משתמש לא נמצא. אנא הירשם תחילה למערכת.");
                }
            }

        } catch (error) {
            console.error("Error during sign in:", error.message);
            throw error;
        }
    }

    /**
     * התנתקות מהמערכת
     */
    static async logout() {
        try {
            console.log("[AuthService] מבצע התנתקות מהמערכת");
            try {
                await signOut(auth);
            } catch (ignored) {
                // התעלם אם במצב offline/local
            }
            localStorage.removeItem(LOCAL_SESSION_KEY);
            return { success: true };
        } catch (error) {
            console.error("Error during logout:", error.message);
            throw error;
        }
    }

    /**
     * שליפת המשתמש המחובר כעת מתוך הסשן
     */
    static getCurrentUser() {
        try {
            const raw = localStorage.getItem(LOCAL_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    /**
     * האזנה לשינויים במצב האימות
     */
    static onAuthChange(callback) {
        if (typeof onAuthStateChanged === "function") {
            return onAuthStateChanged(auth, (firebaseUser) => {
                if (firebaseUser) {
                    callback(this.getCurrentUser());
                } else {
                    callback(this.getCurrentUser());
                }
            });
        }
    }
}
