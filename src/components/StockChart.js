/**
 * StockChart.js - גרף מחירי סגירה (Chart.js).
 * הקו ירוק כשהמחיר עלה בתקופה המוצגת ואדום כשירד.
 * נכתב בעזרת כלי AI (Claude).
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
     * @param {Array<{date: string, close: number}>} history - מחירי סגירה היסטוריים
     */
    render(symbol, history) {
        if (!this.canvas || !Array.isArray(history) || history.length === 0) return;

        // הריסת מופע קודם אם קיים
        if (this.chartInstance) {
            this.chartInstance.destroy();
        }

        const labels = history.map(point => point.date);
        const dataPoints = history.map(point => Number(point.close));

        const ctx = this.canvas.getContext('2d');
        const isDown = dataPoints.at(-1) < dataPoints[0];
        const color = isDown ? '204, 41, 54' : '8, 128, 79';
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.parentElement.clientHeight);
        gradient.addColorStop(0, `rgba(${color}, 0.18)`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);

        this.chartInstance = new Chart(this.canvas, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `שער מניית ${symbol} ($)`,
                    data: dataPoints,
                    borderColor: `rgb(${color})`,
                    borderWidth: 2,
                    pointBackgroundColor: `rgb(${color})`,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                    tension: 0.2,
                    fill: true,
                    backgroundColor: gradient
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0e1318',
                        displayColors: false,
                        padding: 12,
                        callbacks: {
                            label: (context) => ` מחיר סגירה: $${context.parsed.y.toFixed(2)}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#59636e',
                            maxRotation: 0,
                            autoSkipPadding: 24,
                            callback: (index) => labels[index].slice(5).split('-').reverse().join('/')
                        }
                    },
                    y: {
                        position: 'right',
                        border: { display: false },
                        grid: { color: '#e3e7eb' },
                        ticks: {
                            color: '#59636e',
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
