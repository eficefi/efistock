/**
 * GoogleAuth.js - אימות התחברות עם Google.
 * הדפדפן מקבל מ-Firebase אסימון חתום, והשרת בודק את החתימה ואת הפרטים לפני שהוא סומך עליו.
 * נכתב בעזרת כלי AI (Claude).
 */
import { createPublicKey, verify } from 'node:crypto';
import { ExternalApi } from './ExternalApi.js';
import { HttpError } from '../errors.js';

const KEYS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const decode = part => JSON.parse(Buffer.from(part, 'base64url').toString());

export class GoogleAuth extends ExternalApi {
    /** מזהה הפרויקט אינו סודי: הוא קובע לאיזה פרויקט Firebase האסימון חייב להשתייך */
    constructor(projectId) {
        super('התחברות עם Google', projectId);
        this.projectId = projectId;
        this.keys = [];
    }

    /** Google מחליפה מפתחות מדי פעם, ולכן טוענים שוב כשמגיע מפתח לא מוכר */
    async findKey(id) {
        if (!this.keys.some(key => key.kid === id)) this.keys = (await this.request(KEYS_URL)).keys;
        return this.keys.find(key => key.kid === id);
    }

    async verify(idToken) {
        const invalid = new HttpError(401, 'ההתחברות עם Google לא אושרה. נסו שוב.');
        const [header, payload, signature] = String(idToken ?? '').split('.');
        let info, claims;
        try {
            info = decode(header);
            claims = decode(payload);
        } catch { throw invalid; }

        const key = info.alg === 'RS256' && signature && await this.findKey(info.kid);
        if (!key || !verify('RSA-SHA256', Buffer.from(`${header}.${payload}`),
            createPublicKey({ key, format: 'jwk' }), Buffer.from(signature, 'base64url'))) throw invalid;

        const isValid = claims.aud === this.projectId
            && claims.iss === `https://securetoken.google.com/${this.projectId}`
            && claims.exp * 1000 > Date.now()
            && claims.sub && claims.email && claims.email_verified === true
            && claims.firebase?.sign_in_provider === 'google.com';
        if (!isValid) throw invalid;
        return { uid: claims.sub, email: claims.email.toLowerCase(), displayName: String(claims.name || claims.email).slice(0, 60) };
    }
}
