/**
 * AiAnalysis.js - ניתוח AI מובנה, שנוצר מה-JSON שהמודל החזיר.
 * נכתב בעזרת כלי AI (Claude).
 */
const SENTIMENT_LABELS = { positive: 'חיובי', neutral: 'ניטרלי', negative: 'שלילי' };

export class AiAnalysis {
    constructor({ summary, sentiment, riskLevel, opportunities, risks, createdAt }) {
        this.summary = summary;
        this.sentiment = sentiment;
        this.riskLevel = riskLevel;
        this.opportunities = opportunities;
        this.risks = risks;
        this.createdAt = new Date(`${createdAt.replace(' ', 'T')}Z`); // המסד שומר בשעון UTC
    }

    get sentimentLabel() { return SENTIMENT_LABELS[this.sentiment]; }
}
