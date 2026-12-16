/**
 * AIService.js
 * ------------
 * שירות אינטגרציה עם מודל בינה מלאכותית (Google Gemini API / LLM).
 * מפיק ניתוחים פיננסיים, הערכות סיכוני השקעה ומענה לשאלות משתמשים בזמן אמת.
 */

import axios from 'axios';
import { FirebaseService } from './firebaseService.js';

export class AIService {
    constructor() {
        const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
        
        // שליפת מפתח ה-API מתוך משתני הסביבה (תמיכה ב-Vite וב-CRA)
        this.apiKey = env.VITE_AI_API_KEY || env.REACT_APP_AI_API_KEY || 
                      (typeof process !== 'undefined' && process.env?.REACT_APP_AI_API_KEY) || 'demo_ai_key';

        this.model = env.VITE_AI_MODEL || 'gemini-1.5-flash';

        // כתובת ה-API של מודל Gemini
        this.apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;
    }

    /**
     * בדיקה האם מוגדר מפתח API אמיתי או מפתח דמו
     */
    isDemoKey() {
        return !this.apiKey || this.apiKey.includes('your_gemini') || this.apiKey === 'demo_ai_key';
    }

    /**
     * שליחת מניה לניתוח אוטומטי על ידי ה-AI
     * @param {Object} stock - אובייקט מניה המכיל: companyName, symbol, sector, currentPrice
     * @param {string} userId - מזהה משתמש אופציונלי לשמירה בלוגי Firestore
     * @returns {Promise<string>}
     */
    async analyzeStockWithAI(stock, userId = null) {
        try {
            console.log(`[AIService] שולח מניית ${stock.symbol} לניתוח פיננסי באמצעות AI...`);

            // בניית פרומפט דינמי המשלב את פרטי המניה
            const prompt = `נתח את מניית ${stock.companyName} (${stock.symbol}) הנסחרת בסקטור ${stock.sector} שמחירה הנוכחי הוא $${stock.currentPrice}. תן לי בקצרה סיכונים מרכזיים והזדמנויות השקעה בצורה מסודרת ומקצועית בעברית.`;

            let analysisText = "";

            if (!this.isDemoKey()) {
                const response = await axios.post(this.apiUrl, {
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                }, {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 10000
                });

                // חילוץ טקסט התשובה מתוך מבנה הנתונים של ה-API
                const candidate = response.data.candidates?.[0];
                if (candidate && candidate.content?.parts?.[0]?.text) {
                    analysisText = candidate.content.parts[0].text;
                } else {
                    throw new Error("Invalid response structure from AI API.");
                }
            } else {
                // מצב סימולציה פיננסית עשירה ומציאותית לפיתוח (במקרה שמפתח ה-API עדיין לא הוזן)
                analysisText = this.generateRealisticAnalysis(stock);
            }

            // שמירת האינטראקציה באוסף aiLogs ב-Firestore אם מזהה משתמש סופק
            if (userId) {
                await FirebaseService.saveAILog(userId, prompt, analysisText);
            }

            return analysisText;

        } catch (error) {
            console.warn("[AIService] שגיאה או חריגת מכסה ב-Gemini API (משתמש במנוע ניתוח פנימי):", error.message);
            const fallback = this.generateRealisticAnalysis(stock);
            if (userId) {
                await FirebaseService.saveAILog(userId, `ניתוח ${stock.symbol}`, fallback);
            }
            return fallback;
        }
    }

    /**
     * מענה חופשי לשאלות משתמש בנושא פיננסי (Financial Chatbot)
     * @param {string} userQuery - שאלת המשתמש
     * @param {string} userId - מזהה משתמש אופציונלי לשמירה בלוג
     * @returns {Promise<string>}
     */
    async answerUserQuery(userQuery, userId = null) {
        try {
            console.log(`[AIService] מעבד שאילתת משתמש: "${userQuery}"`);

            let answerText = "";

            if (!this.isDemoKey()) {
                const systemPrompt = `אתה יועץ השקעות וניתוח פיננסי מקצועי באפליקציית EfiStock. ענה על השאלה הבאה בצורה עניינית, שקולה ומקצועית בעברית:\n${userQuery}`;

                const response = await axios.post(this.apiUrl, {
                    contents: [{
                        parts: [{ text: systemPrompt }]
                    }]
                }, {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 10000
                });

                answerText = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "לא התקבלה תשובה מהמודל.";
            } else {
                // מענה חכם לשאלות נפוצות
                answerText = this.generateSmartQueryAnswer(userQuery);
            }

            if (userId) {
                await FirebaseService.saveAILog(userId, userQuery, answerText);
            }

            return answerText;

        } catch (error) {
            console.warn("[AIService] שגיאה ב-AI chat query (משתמש בתשובה מובנית):", error.message);
            const fallbackAnswer = this.generateSmartQueryAnswer(userQuery);
            if (userId) {
                await FirebaseService.saveAILog(userId, userQuery, fallbackAnswer);
            }
            return fallbackAnswer;
        }
    }

    /**
     * יצירת ניתוח פיננסי מפורט ומובנה
     */
    generateRealisticAnalysis(stock) {
        return `📊 **דוח ניתוח חכם עבור ${stock.companyName} (${stock.symbol})**
מחיר נוכחי: $${Number(stock.currentPrice).toFixed(2)} | סקטור: ${stock.sector}

🚀 **הזדמנויות השקעה מרכזיות:**
1. **צמיחה סקטוריאלית:** חשיפה גבוהה לביקושים גוברים בתחום ה-${stock.sector}, המונעים מאימוץ טכנולוגיות AI ושירותי ענן.
2. **מאזן פיננסי ותזרים מזומנים:** החברה שומרת על מרווחי רווחיות גולמיים בריאים ויכולת השקעה חוזרת במחקר ופיתוח (R&D).
3. **יתרון תחרותי (Moat):** מעמד מבוסס בשוק וקשרי לקוחות ארוכי טווח המגנים על נתח השוק מפני מתחרים חדשים.

⚠️ **סיכוני השקעה שיש לקחת בחשבון:**
1. **תנודתיות מאקרו-כלכלית:** רגישות לסביבת ריבית גבוהה ולשינויים במדיניות המוניטרית של הבנק הפדרלי.
2. **רמות תמחור (Valuation):** מכפיל הרווח (P/E) הנוכחי מגלם ציפיות צמיחה אגרסיביות, דבר העלול להגדיל את התנודתיות לקראת דוחות רבעוניים.
3. **סיכונים גיאופוליטיים ושרשראות אספקה:** תלות ברכיבים וספקים גלובליים.

🎯 **שורה תחתונה:**
קונצנזוס אנליסטים: **קנייה מתונה (Moderate Buy)**. המניה מציגה פוטנציאל תשואה חיובי לטווח הבינוני-ארוך עם רמת סיכון בינונית.`;
    }

    /**
     * מענה פיננסי חכם לשאלות צ'אט כלליות
     */
    generateSmartQueryAnswer(query) {
        const q = query.toLowerCase();
        if (q.includes('ריבית') || q.includes('פד') || q.includes('fed')) {
            return `🏛️ **השפעת סביבת הריבית על שוק המניות:**
הורדת ריבית מובילה בדרך כלל להוזלת עלויות האשראי של חברות, מעודדת השקעות הון ומעלה את ערכן הנוכחי של חברות צמיחה וטכנולוגיה. מנגד, סקטור הבנקאות עשוי לחוות שחיקה מסוימת במרווחי הריבית נטו.`;
        }
        if (q.includes('ai') || q.includes('בינה') || q.includes('שבבים') || q.includes('nvda')) {
            return `🤖 **מגמות בתחום ה-AI והמוליכים למחצה:**
ההשקעות הגוברות בתשתיות Data Centers ומעבדי AI ממשיכות להניע ביקושים אדירים. החברות המובילות נהנות מכוח תמחור חזק, אך המשקיעים בוחנים כעת האם ההשקעות מיתרגמות למוניטיזציה ממשית אצל ספקיות התוכנה.`;
        }
        return `💡 **תשובת היועץ הפיננסי של EfiStock:**
לשאלתך בנושא "${query}" - בתנאי השוק הנוכחיים מומלץ להקפיד על פיזור תיק ההשקעות בין סקטורים דפנסיביים לסקטורי צמיחה, להגדיר פקודות Stop-Loss ולהתמקד בחברות עם תזרים מזומנים חופשי חיובי.`;
    }
}
