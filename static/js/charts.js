// Charts and Visualization JavaScript
class SentimentCharts {
    constructor() {
        this.charts = new Map();
        this.init();
    }

    init() {
        this.createChartContainers();
        this.bindChartEvents();
    }

    createChartContainers() {
        // Ensure chart containers exist
        const containers = ['sentimentDistribution', 'confidenceTrend', 'timeSeries'];

        containers.forEach(containerId => {
            if (!document.getElementById(containerId)) {
                const container = document.createElement('div');
                container.id = containerId;
                container.className = 'chart-container';
                document.querySelector('.charts-grid')?.appendChild(container);
            }
        });
    }

    bindChartEvents() {
        // Refresh charts on window resize (with debounce)
        window.addEventListener('resize', window.utils.debounce(() => {
            this.charts.forEach(chart => {
                if (chart && typeof chart.resize === 'function') {
                    chart.resize();
                }
            });
        }, 250));
    }

    updateCharts(analysisData) {
        this.updateSentimentDistribution(analysisData.sentiment_distribution);
        this.updateConfidenceChart(analysisData.confidence_scores);
        this.updateTimeSeries(analysisData.historical_data);
    }

    updateSentimentDistribution(distributionData) {
        const ctx = document.getElementById('sentimentDistribution');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.has('distribution')) {
            this.charts.get('distribution').destroy();
        }

        const data = distributionData || {
            positive: 0.4,
            negative: 0.3,
            neutral: 0.3
        };

        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Positive', 'Negative', 'Neutral'],
                datasets: [{
                    data: [data.positive * 100, data.negative * 100, data.neutral * 100],
                    backgroundColor: [
                        '#2ecc71', // green
                        '#e74c3c', // red
                        '#f39c12'  // orange
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed.toFixed(1)}%`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });

        this.charts.set('distribution', chart);
    }

    updateConfidenceChart(confidenceData) {
        const ctx = document.getElementById('confidenceTrend');
        if (!ctx) return;

        if (this.charts.has('confidence')) {
            this.charts.get('confidence').destroy();
        }

        const data = confidenceData || [0.8, 0.7, 0.9, 0.6, 0.8, 0.7];
        const labels = data.map((_, i) => `Analysis ${i + 1}`);

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Confidence Score',
                    data: data.map(score => score * 100),
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3498db',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Confidence: ${context.parsed.y.toFixed(1)}%`;
                            }
                        }
                    }
                }
            }
        });

        this.charts.set('confidence', chart);
    }

    updateTimeSeries(historicalData) {
        const ctx = document.getElementById('timeSeries');
        if (!ctx) return;

        if (this.charts.has('timeSeries')) {
            this.charts.get('timeSeries').destroy();
        }

        const data = historicalData || this.generateSampleTimeSeriesData();

        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Positive',
                    data: data.positive,
                    backgroundColor: '#2ecc71',
                    borderColor: '#27ae60',
                    borderWidth: 1
                }, {
                    label: 'Negative',
                    data: data.negative,
                    backgroundColor: '#e74c3c',
                    borderColor: '#c0392b',
                    borderWidth: 1
                }, {
                    label: 'Neutral',
                    data: data.neutral,
                    backgroundColor: '#f39c12',
                    borderColor: '#d35400',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        stacked: true,
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true
                    }
                },
                plugins: {
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                }
            }
        });

        this.charts.set('timeSeries', chart);
    }

    generateSampleTimeSeriesData() {
        const labels = [];
        const positive = [];
        const negative = [];
        const neutral = [];

        for (let i = 1; i <= 7; i++) {
            labels.push(`Day ${i}`);
            positive.push(Math.random() * 50 + 30);
            negative.push(Math.random() * 30 + 10);
            neutral.push(Math.random() * 20 + 10);
        }

        return { labels, positive, negative, neutral };
    }

    exportChart(chartId, format = 'png') {
        const chart = this.charts.get(chartId);
        if (chart) {
            const link = document.createElement('a');
            link.download = `chart-${chartId}.${format}`;
            link.href = chart.toBase64Image();
            link.click();
        }
    }

    destroyAllCharts() {
        this.charts.forEach(chart => chart.destroy());
        this.charts.clear();
    }
}

// Initialize charts when available
if (typeof Chart !== 'undefined') {
    window.sentimentCharts = new SentimentCharts();
}

// Global function to update charts from app.js
window.updateCharts = function(analysisData) {
    if (window.sentimentCharts) {
        window.sentimentCharts.updateCharts(analysisData);
    }
};