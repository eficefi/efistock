/**
 * ApiService.js - כל התקשורת עם השרת עוברת כאן, בצורה אסינכרונית.
 * נכתב בעזרת כלי AI (Claude).
 */
const TOKEN_KEY = 'efistock-token';

export class ApiService {
    static get hasToken() { return Boolean(localStorage.getItem(TOKEN_KEY)); }
    static setToken(token) { localStorage.setItem(TOKEN_KEY, token); }
    static clearToken() { localStorage.removeItem(TOKEN_KEY); }

    static async request(method, path, body) {
        const headers = {};
        if (body) headers['Content-Type'] = 'application/json';
        if (this.hasToken) headers.Authorization = `Bearer ${localStorage.getItem(TOKEN_KEY)}`;

        let response;
        try {
            response = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
        } catch {
            throw new Error('אין חיבור לשרת. ודאו שהוא פועל ונסו שוב.');
        }
        const data = await response.json().catch(() => null);
        const isMissing = data === null && response.status !== 204; // למשל דף HTML במקום JSON
        if (!response.ok || isMissing) {
            throw Object.assign(new Error(data?.error || 'השרת לא החזיר תשובה תקינה. ודאו שהוא פועל: npm run dev'), { status: response.status });
        }
        return data;
    }

    static get(path) { return this.request('GET', path); }
    static post(path, body) { return this.request('POST', path, body); }
    static patch(path, body) { return this.request('PATCH', path, body); }
    static delete(path) { return this.request('DELETE', path); }
}
