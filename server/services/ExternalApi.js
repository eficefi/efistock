/**
 * ExternalApi.js - מחלקת אב לכל שירות חיצוני: מפתח, זמן קצוב וטיפול בשגיאות.
 * נכתב בעזרת כלי AI (Claude).
 */
import { HttpError } from '../errors.js';

export class ExternalApi {
    constructor(name, apiKey, timeoutMs = 10_000) {
        this.name = name;
        this.apiKey = apiKey;
        this.timeoutMs = timeoutMs;
    }

    async request(url, options = {}) {
        if (!this.apiKey) throw new HttpError(503, `${this.name}: חסר מפתח בקובץ .env.`);
        try {
            const response = await fetch(url, { ...options, signal: AbortSignal.timeout(this.timeoutMs) });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.warn(`${this.name}: ${error.message}`);
            throw new HttpError(502, `${this.name} לא זמין כרגע. נסו שוב בעוד דקה.`);
        }
    }
}
