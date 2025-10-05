document.addEventListener('DOMContentLoaded', function() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resultsSection = document.getElementById('results');
    const loadingSpinner = document.getElementById('loading');

    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', analyzeSocialMedia);
    }

    function analyzeSocialMedia() {
        showLoading();

        // Simulate API call to backend
        fetch('/analyze', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({})
        })
        .then(response => response.json())
        .then(data => {
            hideLoading();
            if (data.success) {
                displayResults(data.analysis);
            } else {
                showError(data.error);
            }
        })
        .catch(error => {
            hideLoading();
            showError('An error occurred while analyzing data.');
        });
    }

    function showLoading() {
        loadingSpinner.style.display = 'block';
        resultsSection.style.display = 'none';
    }

    function hideLoading() {
        loadingSpinner.style.display = 'none';
        resultsSection.style.display = 'block';
    }

    function displayResults(analysis) {
        // Update statistics
        document.getElementById('totalPosts').textContent = analysis.total_posts;
        document.getElementById('avgSentiment').textContent = analysis.avg_sentiment;
        document.getElementById('positivePosts').textContent = analysis.sentiment_distribution.positive;
        document.getElementById('negativePosts').textContent = analysis.sentiment_distribution.negative;
        document.getElementById('neutralPosts').textContent = analysis.sentiment_distribution.neutral;
        document.getElementById('avgLikes').textContent = analysis.engagement.avg_likes;
        document.getElementById('avgShares').textContent = analysis.engagement.avg_shares;

        // Update charts
        document.getElementById('sentimentChart').src = 'data:image/png;base64,' + analysis.charts.sentiment;
        document.getElementById('engagementChart').src = 'data:image/png;base64,' + analysis.charts.engagement;
        document.getElementById('wordcloudChart').src = 'data:image/png;base64,' + analysis.charts.wordcloud;

        // Display sample data
        displaySampleData(analysis.sample_data);
    }

    function displaySampleData(sampleData) {
        const tbody = document.getElementById('sampleData');
        tbody.innerHTML = '';

        sampleData.forEach((post, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${post.text}</td>
                <td>${post.sentiment_label}</td>
                <td>${post.likes}</td>
                <td>${post.shares}</td>
            `;
            tbody.appendChild(row);
        });
    }

    function showError(message) {
        alert('Error: ' + message);
    }
});