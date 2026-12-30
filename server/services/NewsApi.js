/**
 * NewsApi.js - חדשות כלכלה מ-NewsAPI, עם זיכרון מטמון. נכתב בעזרת כלי AI (Claude).
 */
import { ExternalApi } from './ExternalApi.js';

const CACHE_MS = 30 * 60 * 1000;

export class NewsApi extends ExternalApi {
    constructor(apiKey) {
        super('שירות החדשות', apiKey);
        this.cache = { articles: [], expires: 0 };
    }

    async getLatest() {
        if (this.cache.expires > Date.now()) return this.cache.articles;
        const params = new URLSearchParams({ q: 'stock market', language: 'en', sortBy: 'publishedAt', pageSize: '10' });
        const data = await this.request(`https://newsapi.org/v2/everything?${params}`, {
            headers: { 'X-Api-Key': this.apiKey, 'User-Agent': 'EfiStock' }
        });
        const articles = data.articles.map(article => ({
            title: article.title || '',
            description: article.description || '',
            url: article.url || '',
            source: article.source?.name || 'News',
            publishedAt: article.publishedAt || null
        }));
        this.cache = { articles, expires: Date.now() + CACHE_MS };
        return articles;
    }
}
