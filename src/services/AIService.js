import axios from 'axios';
import { FirebaseService } from './firebaseService.js';

export class AIService {
    constructor() {
        const env = import.meta.env || {};
        this.apiKey = env.VITE_AI_API_KEY || '';
        this.model = env.VITE_AI_MODEL || 'gemini-1.5-flash';
        this.apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;
    }

    async generateText(prompt) {
        if (!this.apiKey || /^(demo|your_|placeholder)/i.test(this.apiKey)) {
            throw new Error('שירות ה-AI אינו מוגדר.');
        }

        const response = await axios.post(this.apiUrl, {
            contents: [{ parts: [{ text: prompt }] }]
        }, {
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': this.apiKey
            },
            timeout: 10000
        });

        const text = response.data?.candidates?.[0]?.content?.parts
            ?.map(part => part.text || '')
            .join('')
            .trim();
        if (!text) {
            throw new Error('שירות ה-AI לא החזיר תשובה תקינה.');
        }
        return text;
    }

    async analyzeStockWithAI(stock, userId = null) {
        const priceSource = stock.priceSource === 'api' ? 'מחיר שנשמר מ-API, שעשוי להיות לא עדכני' : 'מחיר דוגמה, לא מחיר שוק';
        const prompt = `נתח את מניית ${stock.companyName} (${stock.symbol}) בסקטור ${stock.sector}, לפי המחיר שסופק: $${stock.currentPrice} (${priceSource}). אל תציג מחיר דוגמה כנתון שוק. הפרד בין מידע שסופק, אי-ודאות, סיכונים והזדמנויות. אל תמציא נתונים פיננסיים או המלצת קנייה. השב בעברית וציין שהניתוח אינו ייעוץ השקעות.`;
        const analysis = await this.generateText(prompt);
        if (userId && userId !== 'guest') {
            await FirebaseService.saveAILog(userId, prompt, analysis);
        }
        return analysis;
    }

    async answerUserQuery(userQuery, userId = null) {
        const prompt = `ענה בעברית על השאלה הבאה בנושא פיננסי. אל תציג מידע לא מאומת כעובדה, אל תיתן ייעוץ השקעות אישי, וציין אי-ודאות כשצריך:\n${userQuery}`;
        const answer = await this.generateText(prompt);
        if (userId && userId !== 'guest') {
            await FirebaseService.saveAILog(userId, userQuery, answer);
        }
        return answer;
    }
}
