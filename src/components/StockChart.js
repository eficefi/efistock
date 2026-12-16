/**
 * StockChart.js
 * -------------
 * רכיב גרף מחירים אינטראקטיבי מבוסס Chart.js.
 * מציג תנועות שערים היסטוריות עם גרדיאנט FinTech מודרני.
 */

import Chart from 'chart.js/auto';

export class StockChart {
    constructor(canvasElement) {
        this.canvas = canvasElement;
        this.chartInstance = null;
    }

    /**
     * יצירה ורינדור של גרף המחירים
     * @param {string} symbol - סימול המניה
     * @param {number} currentPrice - מחיר נוכחי
     */
    render(symbol, currentPrice) {
        if (!this.canvas) return;

        // הריסת מופע קודם אם קיים
        if (this.chartInstance) {
            this.chartInstance.destroy();
        }

        // יצירת היסטוריית מחירים מציאותית
        const pointsCount = 14;
        const labels = [];
        const dataPoints = [];
        let priceCursor = currentPrice * 0.92;

        const now = new Date();
        for (let i = pointsCount - 1; i >= 0; i--) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            labels.push(date.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }));
            
            // תנודתיות שוק אקראית עם מגמה לקראת המחיר הנוכחי
            const fluctuation = (Math.random() - 0.46) * (currentPrice * 0.025);
            priceCursor = +(priceCursor + fluctuation).toFixed(2);
            dataPoints.push(priceCursor);
        }
        // נקודה אחרונה היא המחיר הנוכחי המדויק
        dataPoints[dataPoints.length - 1] = Number(currentPrice);

        const ctx = this.canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 320);
        gradient.addColorStop(0, 'rgba(99, 102, 241, 0.45)');
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

        this.chartInstance = new Chart(this.canvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `שער מניית ${symbol} ($)`,
                    data: dataPoints,
                    borderColor: '#6366f1',
                    borderWidth: 3,
                    pointBackgroundColor: '#06b6d4',
                    pointBorderColor: '#ffffff',
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    tension: 0.35,
                    fill: true,
                    backgroundColor: gradient
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        
                        labels: {
                            color: '#cbd5e1',
                            font: { family: 'Rubik, sans-serif', size: 12 }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#f8fafc',
                        bodyColor: '#38bdf8',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        callbacks: {
                            label: (context) => ` מחיר סגירה: $${context.parsed.y.toFixed(2)}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: { color: '#94a3b8', font: { family: 'monospace' } }
                    },
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.05)' },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'monospace' },
                            callback: (val) => `$${val}`
                        }
                    }
                }
            }
        });
    }

    destroy() {
        if (this.chartInstance) {
            this.chartInstance.destroy();
            this.chartInstance = null;
        }
    }
}
