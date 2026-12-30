/**
 * AnalysisRepository.js - הטבלאות ai_analyses ו-ai_points. נכתב בעזרת כלי AI (Claude).
 */
import { BaseRepository } from './BaseRepository.js';

export class AnalysisRepository extends BaseRepository {
    /** שומר את הניתוח ואת כל הנקודות שלו בפעולה אחת */
    async save(userId, symbol, { summary, sentiment, riskLevel, opportunities, risks }) {
        await this.transaction(async tx => {
            const { lastInsertRowid: id } = await tx.run(
                'INSERT INTO ai_analyses (user_id, symbol, summary, sentiment, risk_level) VALUES (?, ?, ?, ?, ?)',
                userId, symbol, summary, sentiment, riskLevel);
            await tx.runMany('INSERT INTO ai_points (analysis_id, kind, text) VALUES (?, ?, ?)', [
                ...opportunities.map(text => [id, 'opportunity', text]),
                ...risks.map(text => [id, 'risk', text])
            ]);
        });
        return this.findLatest(userId, symbol);
    }

    async findLatest(userId, symbol) {
        const analysis = await this.get(`
            SELECT id, summary, sentiment, risk_level AS riskLevel, created_at AS createdAt
            FROM ai_analyses WHERE user_id = ? AND symbol = ? ORDER BY id DESC LIMIT 1`, userId, symbol);
        if (!analysis) return null;
        const points = await this.all('SELECT kind, text FROM ai_points WHERE analysis_id = ? ORDER BY id', analysis.id);
        const textsOf = kind => points.filter(point => point.kind === kind).map(point => point.text);
        return { ...analysis, opportunities: textsOf('opportunity'), risks: textsOf('risk') };
    }
}
