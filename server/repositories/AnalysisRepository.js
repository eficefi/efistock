/**
 * AnalysisRepository.js - הטבלאות ai_analyses ו-ai_points. נכתב בעזרת כלי AI (Claude).
 */
import { BaseRepository } from './BaseRepository.js';

export class AnalysisRepository extends BaseRepository {
    /** שומר את הניתוח ואת כל הנקודות שלו בפעולה אחת */
    save(userId, symbol, { summary, sentiment, riskLevel, opportunities, risks }) {
        this.transaction(() => {
            const { lastInsertRowid: id } = this.run(
                'INSERT INTO ai_analyses (user_id, symbol, summary, sentiment, risk_level) VALUES (?, ?, ?, ?, ?)',
                userId, symbol, summary, sentiment, riskLevel);
            const addPoint = (kind, text) =>
                this.run('INSERT INTO ai_points (analysis_id, kind, text) VALUES (?, ?, ?)', id, kind, text);
            opportunities.forEach(text => addPoint('opportunity', text));
            risks.forEach(text => addPoint('risk', text));
        });
        return this.findLatest(userId, symbol);
    }

    findLatest(userId, symbol) {
        const analysis = this.get(`
            SELECT id, summary, sentiment, risk_level AS riskLevel, created_at AS createdAt
            FROM ai_analyses WHERE user_id = ? AND symbol = ? ORDER BY id DESC LIMIT 1`, userId, symbol);
        if (!analysis) return null;
        const points = this.all('SELECT kind, text FROM ai_points WHERE analysis_id = ? ORDER BY id', analysis.id);
        const textsOf = kind => points.filter(point => point.kind === kind).map(point => point.text);
        return { ...analysis, opportunities: textsOf('opportunity'), risks: textsOf('risk') };
    }
}
