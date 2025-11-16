# Sentiment Analysis Visualization Documentation

This directory contains all visualizations and reports generated from sentiment analysis results.

## Directory Structure

## Visualization Files

### Charts

#### model_comparison.png
- **Purpose**: Compare performance metrics across different sentiment analysis models
- **Metrics**: Accuracy, Precision, Recall, F1-Score
- **Models**: Transformer, Sklearn SVM, TextBlob, VADER, Ensemble
- **Usage**: Model selection and performance evaluation

#### platform_analysis.png
- **Purpose**: Analyze sentiment distribution across different social media platforms
- **Platforms**: Twitter, Facebook, Instagram
- **Metrics**: Positive/Negative/Neutral percentages, confidence scores
- **Usage**: Platform-specific sentiment insights

#### sentiment_pie.png
- **Purpose**: Visualize overall sentiment distribution
- **Segments**: Positive, Negative, Neutral
- **Data**: Aggregated results from all platforms and models
- **Usage**: Quick overview of general sentiment trends

### Reports

#### daily_report.pdf
- **Frequency**: Generated daily
- **Content**:
  - Daily sentiment summary
  - Key positive/negative mentions
  - Platform-specific insights
  - Trending topics analysis
  - Recommendation alerts
- **Audience**: Social media team, customer service

#### weekly_summary.pdf
- **Frequency**: Generated weekly (Monday)
- **Content**:
  - Weekly sentiment trends
  - Comparative analysis with previous week
  - Performance metrics for models
  - Platform engagement analysis
  - Strategic recommendations
- **Audience**: Management, marketing team, data science team

### Wordclouds

#### positive_words.png
- **Data Source**: Texts classified as positive sentiment
- **Color Scheme**: Green tones
- **Top Words**: love, great, amazing, excellent, perfect, good
- **Usage**: Identify positive brand associations and customer satisfaction drivers

#### negative_words.png
- **Data Source**: Texts classified as negative sentiment
- **Color Scheme**: Red tones
- **Top Words**: terrible, awful, horrible, bad, disappointing, worst
- **Usage**: Identify pain points and areas for improvement

#### neutral_words.png
- **Data Source**: Texts classified as neutral sentiment
- **Color Scheme**: Blue tones
- **Top Words**: okay, average, normal, standard, regular, fine
- **Usage**: Understand neutral customer feedback and informational content

## Generation Process

### Automated Pipeline
1. **Data Collection**: Raw social media data from all platforms
2. **Sentiment Analysis**: Multiple models run in parallel
3. **Results Aggregation**: Ensemble method combines model outputs
4. **Visualization Generation**: Charts and wordclouds created automatically
5. **Report Compilation**: PDF reports generated with latest insights

### Update Schedule
- **Charts**: Regenerated every 6 hours
- **Wordclouds**: Regenerated daily at 02:00 UTC
- **Daily Reports**: Generated at 23:00 UTC daily
- **Weekly Reports**: Generated Monday at 09:00 UTC

## Usage Examples

### Python API
```python
from sentiment_results.visualizations.wordclouds import WordCloudManager

# Access wordclouds
wc_manager = WordCloudManager()
positive_wc_path = wc_manager.get_wordcloud_path('positive')

# Get all visualization metadata
charts_dir = Path('sentiment_results/visualizations/charts')
model_comparison_path = charts_dir / 'model_comparison.png'