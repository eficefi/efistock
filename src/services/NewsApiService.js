/**
 * NewsApiService.js
 * -----------------
 * שירות אסינכרוני לשליפת מבזקי חדשות כלכליות ופיננסיות באמצעות Axios.
 */

import axios from 'axios';

export class NewsApiService {
    constructor() {
        const env = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
        this.apiKey = env.VITE_NEWS_API_KEY || '';
        this.baseUrl = 'https://newsapi.org/v2/everything';
    }

    /**
     * שליפת מבזקי חדשות כלכליות
     * @param {string} query - מילת מפתח לחיפוש (ברירת מחדל: 'stocks market')
     * @returns {Promise<Array<{title: string, description: string, url: string, publishedAt: string}>>}
     */
    async getEconomicNews(query = 'stocks market') {
        if (!this.apiKey || /^(demo|your_|placeholder)/i.test(this.apiKey)) {
            throw new Error('שירות החדשות אינו מוגדר. יש להגדיר VITE_NEWS_API_KEY.');
        }

        const response = await axios.get(this.baseUrl, {
            params: {
                q: query,
                language: 'en',
                sortBy: 'publishedAt',
                apiKey: this.apiKey
            },
            timeout: 8000
        });

        if (response.data?.status !== 'ok' || !Array.isArray(response.data.articles)) {
            throw new Error(response.data?.message || 'שירות החדשות החזיר תשובה לא תקינה.');
        }
        return response.data.articles.slice(0, 8).map(article => ({
            title: article.title || 'כתבה ללא כותרת',
            description: article.description || '',
            url: article.url || '',
            publishedAt: article.publishedAt || '',
            source: article.source?.name || 'מקור לא ידוע'
        }));
    }
}
