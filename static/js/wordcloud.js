// Word Cloud Visualization
class SentimentWordCloud {
    constructor(containerId = 'wordCloud') {
        this.containerId = containerId;
        this.canvas = null;
        this.ctx = null;
        this.words = [];
        this.animationId = null;
        this.init();
    }

    init() {
        this.createCanvas();
        this.bindEvents();
    }

    createCanvas() {
        let container = document.getElementById(this.containerId);
        if (!container) {
            container = document.createElement('div');
            container.id = this.containerId;
            container.className = 'wordcloud-container';
            document.querySelector('.results-container')?.appendChild(container);
        }

        // Clear container
        container.innerHTML = '';

        // Create canvas
        this.canvas = document.createElement('canvas');
        this.canvas.width = container.clientWidth || 400;
        this.canvas.height = 300;
        this.canvas.className = 'wordcloud-canvas';

        container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
    }

    bindEvents() {
        window.addEventListener('resize', window.utils.debounce(() => {
            this.resizeCanvas();
        }, 250));
    }

    resizeCanvas() {
        const container = document.getElementById(this.containerId);
        if (container && this.canvas) {
            this.canvas.width = container.clientWidth;
            this.drawWordCloud(this.words);
        }
    }

    updateWordCloud(wordData) {
        if (!wordData || !Array.isArray(wordData)) {
            console.warn('Invalid word data for word cloud');
            return;
        }

        this.words = wordData.map(item => ({
            text: item.word || item.text,
            size: this.calculateFontSize(item.size || item.weight || 1),
            color: this.getColorBySentiment(item.sentiment),
            sentiment: item.sentiment
        }));

        this.drawWordCloud(this.words);
    }

    calculateFontSize(weight) {
        const minSize = 14;
        const maxSize = 60;
        return minSize + (weight * (maxSize - minSize));
    }

    getColorBySentiment(sentiment) {
        const colorMap = {
            'positive': '#2ecc71', // green
            'negative': '#e74c3c', // red
            'neutral': '#f39c12',  // orange
            'default': '#3498db'   // blue
        };
        return colorMap[sentiment?.toLowerCase()] || colorMap.default;
    }

    drawWordCloud(words) {
        if (!this.ctx || !this.canvas) return;

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (!words || words.length === 0) {
            this.drawNoDataMessage();
            return;
        }

        // Cancel any existing animation
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        // Sort words by size (largest first)
        const sortedWords = [...words].sort((a, b) => b.size - a.size);

        const placedWords = [];
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // Animation variables
        let currentWordIndex = 0;
        const maxWords = Math.min(sortedWords.length, 50); // Limit number of words

        const animate = () => {
            if (currentWordIndex >= maxWords) return;

            const word = sortedWords[currentWordIndex];
            if (this.placeWord(word, placedWords, centerX, centerY)) {
                currentWordIndex++;
            }

            this.animationId = requestAnimationFrame(animate);
        };

        animate();
    }

    placeWord(word, placedWords, centerX, centerY) {
        this.ctx.save();

        // Set font and measure text
        this.ctx.font = `${word.size}px Arial, sans-serif`;
        this.ctx.fillStyle = word.color;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        const metrics = this.ctx.measureText(word.text);
        const textWidth = metrics.width;
        const textHeight = word.size;

        // Try multiple positions
        const maxAttempts = 100;
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            // Spiral placement
            const angle = attempt * 0.1;
            const radius = 5 * Math.sqrt(attempt);

            let x = centerX + Math.cos(angle) * radius;
            let y = centerY + Math.sin(angle) * radius;

            // Adjust for text size
            x -= textWidth / 2;
            y -= textHeight / 2;

            if (this.isPositionAvailable(x, y, textWidth, textHeight, placedWords)) {
                // Draw the word
                this.ctx.fillText(word.text, x + textWidth / 2, y + textHeight / 2);

                // Store placed word info
                placedWords.push({
                    x, y, width: textWidth, height: textHeight, text: word.text
                });

                this.ctx.restore();
                return true;
            }
        }

        this.ctx.restore();
        return false;
    }

    isPositionAvailable(x, y, width, height, placedWords) {
        // Check canvas boundaries
        if (x < 0 || y < 0 || x + width > this.canvas.width || y + height > this.canvas.height) {
            return false;
        }

        // Check overlap with other words
        for (const placedWord of placedWords) {
            if (this.checkOverlap(x, y, width, height, placedWord.x, placedWord.y, placedWord.width, placedWord.height)) {
                return false;
            }
        }

        return true;
    }

    checkOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
        return !(x1 + w1 < x2 || x2 + w2 < x1 || y1 + h1 < y2 || y2 + h2 < y1);
    }

    drawNoDataMessage() {
        this.ctx.fillStyle = '#7f8c8d';
        this.ctx.font = '16px Arial, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(
            'No word data available',
            this.canvas.width / 2,
            this.canvas.height / 2
        );
    }

    exportAsImage(format = 'png') {
        if (!this.canvas) return;

        const link = document.createElement('a');
        link.download = `wordcloud-${new Date().getTime()}.${format}`;
        link.href = this.canvas.toDataURL(`image/${format}`);
        link.click();
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.canvas) {
            this.canvas.remove();
        }
    }
}

// Initialize word cloud
document.addEventListener('DOMContentLoaded', () => {
    window.wordCloud = new SentimentWordCloud();
});

// Global function to update word cloud from app.js
window.updateWordCloud = function(wordData) {
    if (window.wordCloud) {
        window.wordCloud.updateWordCloud(wordData);
    }
};