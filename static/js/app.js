// Main Application JavaScript
class SentimentAnalysisApp {
    constructor() {
        this.apiBaseUrl = '/api';
        this.currentText = '';
        this.sentimentResults = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadInitialData();
    }

    bindEvents() {
        // Analyze button click
        document.getElementById('analyzeBtn')?.addEventListener('click', () => this.analyzeText());

        // Enter key in text input
        document.getElementById('textInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.analyzeText();
            }
        });

        // File upload
        document.getElementById('fileUpload')?.addEventListener('change', (e) => this.handleFileUpload(e));

        // Clear button
        document.getElementById('clearBtn')?.addEventListener('click', () => this.clearInput());

        // Example text buttons
        document.querySelectorAll('.example-text').forEach(btn => {
            btn.addEventListener('click', (e) => this.useExampleText(e.target.dataset.text));
        });
    }

    async analyzeText() {
        const textInput = document.getElementById('textInput');
        const text = textInput.value.trim();

        if (!text) {
            this.showAlert('Please enter some text to analyze.', 'warning');
            return;
        }

        this.currentText = text;
        this.showLoading(true);

        try {
            const response = await fetch(`${this.apiBaseUrl}/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) {
                throw new Error('Analysis failed');
            }

            const result = await response.json();
            this.sentimentResults = result;
            this.displayResults(result);

        } catch (error) {
            console.error('Error analyzing text:', error);
            this.showAlert('Error analyzing text. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayResults(results) {
        this.hideAllResultSections();

        // Update sentiment result
        const sentimentElement = document.getElementById('sentimentResult');
        const confidenceElement = document.getElementById('confidenceScore');
        const confidenceBar = document.getElementById('confidenceBar');

        if (sentimentElement && results.sentiment) {
            sentimentElement.textContent = results.sentiment.label;
            sentimentElement.className = `sentiment-label ${results.sentiment.label.toLowerCase()}`;
        }

        if (confidenceElement && results.confidence) {
            const confidencePercent = (results.confidence * 100).toFixed(1);
            confidenceElement.textContent = `${confidencePercent}%`;
        }

        if (confidenceBar && results.confidence) {
            confidenceBar.style.width = `${results.confidence * 100}%`;
            confidenceBar.className = `confidence-fill ${this.getSentimentColorClass(results.sentiment.label)}`;
        }

        // Show results section
        document.getElementById('resultsSection').classList.remove('hidden');

        // Update word cloud if available
        if (results.word_cloud && window.updateWordCloud) {
            updateWordCloud(results.word_cloud);
        }

        // Update charts if available
        if (results.sentiment_distribution && window.updateCharts) {
            updateCharts(results);
        }
    }

    getSentimentColorClass(sentiment) {
        const colorMap = {
            'positive': 'bg-success',
            'negative': 'bg-danger',
            'neutral': 'bg-warning'
        };
        return colorMap[sentiment.toLowerCase()] || 'bg-primary';
    }

    async handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.type !== 'text/plain' && !file.name.endsWith('.txt')) {
            this.showAlert('Please upload a text file (.txt)', 'warning');
            return;
        }

        try {
            const text = await this.readFileAsText(file);
            document.getElementById('textInput').value = text;
            this.showAlert('File loaded successfully!', 'success');
        } catch (error) {
            this.showAlert('Error reading file', 'error');
        }
    }

    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    useExampleText(text) {
        document.getElementById('textInput').value = text;
        this.showAlert('Example text loaded! Click Analyze to see results.', 'info');
    }

    clearInput() {
        document.getElementById('textInput').value = '';
        this.hideAllResultSections();
        this.showAlert('Input cleared', 'info');
    }

    hideAllResultSections() {
        document.getElementById('resultsSection').classList.add('hidden');
    }

    showLoading(show) {
        const loadingElement = document.getElementById('loading');
        const analyzeBtn = document.getElementById('analyzeBtn');

        if (loadingElement) {
            loadingElement.style.display = show ? 'block' : 'none';
        }

        if (analyzeBtn) {
            analyzeBtn.disabled = show;
            analyzeBtn.textContent = show ? 'Analyzing...' : 'Analyze Sentiment';
        }
    }

    showAlert(message, type = 'info') {
        // Remove existing alerts
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <span>${message}</span>
            <button class="alert-close">&times;</button>
        `;

        // Add styles if not exists
        if (!document.querySelector('#alertStyles')) {
            const styles = document.createElement('style');
            styles.id = 'alertStyles';
            styles.textContent = `
                .alert {
                    padding: 12px 16px;
                    border-radius: 4px;
                    margin: 10px 0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    animation: slideIn 0.3s ease;
                }
                .alert-success { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
                .alert-error { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
                .alert-warning { background: #fff3cd; color: #856404; border: 1px solid #ffeaa7; }
                .alert-info { background: #d1ecf1; color: #0c5460; border: 1px solid #bee5eb; }
                .alert-close { background: none; border: none; font-size: 18px; cursor: pointer; }
                @keyframes slideIn {
                    from { transform: translateY(-20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        alert.querySelector('.alert-close').addEventListener('click', () => alert.remove());

        const container = document.querySelector('.main-content') || document.body;
        container.insertBefore(alert, container.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }

    async loadInitialData() {
        try {
            // Load initial stats or recent analyses
            const response = await fetch(`${this.apiBaseUrl}/stats`);
            if (response.ok) {
                const stats = await response.json();
                this.updateDashboardStats(stats);
            }
        } catch (error) {
            console.log('Could not load initial stats');
        }
    }

    updateDashboardStats(stats) {
        // Update any dashboard statistics if needed
        console.log('Dashboard stats:', stats);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.sentimentApp = new SentimentAnalysisApp();
});

// Utility functions
window.utils = {
    formatPercentage: (value) => `${(value * 100).toFixed(1)}%`,

    formatNumber: (num) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    },

    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};