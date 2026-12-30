/**
 * AiApi.js - ניתוח מניה עם Gemini.
 * המודל מקבל סכמה (Structured Output) ומחזיר JSON, שהקוד מפענח, בודק ושומר במסד.
 * נכתב בעזרת כלי AI (Claude).
 */
import { ExternalApi } from './ExternalApi.js';
import { HttpError } from '../errors.js';

const SENTIMENTS = ['positive', 'neutral', 'negative'];

const ANALYSIS_SCHEMA = {
    type: 'OBJECT',
    properties: {
        summary: { type: 'STRING', description: 'סיכום בעברית, 2-3 משפטים' },
        sentiment: { type: 'STRING', enum: SENTIMENTS },
        riskLevel: { type: 'INTEGER', description: 'רמת סיכון מ-1 (נמוך) עד 5 (גבוה)' },
        opportunities: { type: 'ARRAY', items: { type: 'STRING' }, description: '2-4 הזדמנויות, משפט קצר לכל אחת' },
        risks: { type: 'ARRAY', items: { type: 'STRING' }, description: '2-4 סיכונים, משפט קצר לכל אחד' }
    },
    required: ['summary', 'sentiment', 'riskLevel', 'opportunities', 'risks']
};

export class AiApi extends ExternalApi {
    constructor(apiKey, model) {
        super('שירות ה-AI', apiKey, 60_000);
        this.model = model;
    }

    async analyze(stock, history) {
        const prices = history.map(point => `${point.date}: $${point.close}`).join('\n');
        const prompt = `נתח בעברית את המניה ${stock.companyName} (${stock.symbol}) מסקטור ${stock.sector}.
מחירי הסגירה האחרונים:
${prices || 'אין נתוני מחירים. ציין זאת בסיכום.'}
הסתמך על המחירים האלה ועל ידע כללי. אל תמציא נתונים פיננסיים ואל תמליץ לקנות או למכור.`;

        const data = await this.request(
            `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: 'application/json', responseSchema: ANALYSIS_SCHEMA }
                })
            });
        return AiApi.parse(data.candidates?.[0]?.content?.parts?.map(part => part.text ?? '').join(''));
    }

    /** לא סומכים על המודל: בודקים כל שדה לפני שמשתמשים בו */
    static parse(json) {
        const isTextList = list => Array.isArray(list) && list.every(item => typeof item === 'string');
        try {
            const { summary, sentiment, riskLevel, opportunities, risks } = JSON.parse(json);
            const isValid = typeof summary === 'string' && summary && SENTIMENTS.includes(sentiment)
                && Number.isInteger(riskLevel) && riskLevel >= 1 && riskLevel <= 5
                && isTextList(opportunities) && isTextList(risks);
            if (isValid) return { summary, sentiment, riskLevel, opportunities, risks };
        } catch { /* JSON לא תקין - ממשיכים לשגיאה */ }
        throw new HttpError(502, 'ה-AI החזיר תשובה לא תקינה. נסו שוב.');
    }
}
