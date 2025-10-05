from flask import Blueprint, render_template, request, jsonify
import pandas as pd
import numpy as np
from textblob import TextBlob
import matplotlib.pyplot as plt
import seaborn as sns
from wordcloud import WordCloud
import io
import base64

main = Blueprint('main', __name__)

# Sample data for demonstration
sample_posts = [
    {"text": "I love this product! It's amazing!", "likes": 150, "shares": 25},
    {"text": "Not happy with the service. Very disappointed.", "likes": 5, "shares": 2},
    {"text": "Great customer support and fast delivery!", "likes": 89, "shares": 15},
    {"text": "The quality could be better for the price.", "likes": 23, "shares": 3},
    {"text": "Absolutely fantastic experience! Will buy again.", "likes": 210, "shares": 45}
]


@main.route('/')
def index():
    return render_template('index.html')


@main.route('/about')
def about():
    return render_template('about.html')


@main.route('/analyze', methods=['POST'])
def analyze():
    try:
        # Get data from request
        data = request.get_json()

        # For demo, using sample data
        posts = sample_posts

        # Perform analysis
        analysis_results = perform_sentiment_analysis(posts)

        return jsonify({
            'success': True,
            'analysis': analysis_results
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        })


def perform_sentiment_analysis(posts):
    # Convert to DataFrame
    df = pd.DataFrame(posts)

    # Sentiment analysis
    df['sentiment'] = df['text'].apply(lambda x: TextBlob(x).sentiment.polarity)
    df['sentiment_label'] = df['sentiment'].apply(
        lambda x: 'Positive' if x > 0.1 else 'Negative' if x < -0.1 else 'Neutral'
    )

    # Basic statistics
    total_posts = len(df)
    avg_sentiment = df['sentiment'].mean()
    positive_posts = len(df[df['sentiment_label'] == 'Positive'])
    negative_posts = len(df[df['sentiment_label'] == 'Negative'])
    neutral_posts = len(df[df['sentiment_label'] == 'Neutral'])

    # Engagement metrics
    avg_likes = df['likes'].mean()
    avg_shares = df['shares'].mean()

    # Generate charts
    sentiment_chart = generate_sentiment_chart(df)
    engagement_chart = generate_engagement_chart(df)
    wordcloud_chart = generate_wordcloud(df)

    return {
        'total_posts': total_posts,
        'avg_sentiment': round(avg_sentiment, 3),
        'sentiment_distribution': {
            'positive': positive_posts,
            'negative': negative_posts,
            'neutral': neutral_posts
        },
        'engagement': {
            'avg_likes': round(avg_likes, 2),
            'avg_shares': round(avg_shares, 2)
        },
        'charts': {
            'sentiment': sentiment_chart,
            'engagement': engagement_chart,
            'wordcloud': wordcloud_chart
        },
        'sample_data': df.to_dict('records')
    }


def generate_sentiment_chart(df):
    plt.figure(figsize=(8, 6))
    sentiment_counts = df['sentiment_label'].value_counts()
    plt.pie(sentiment_counts.values, labels=sentiment_counts.index, autopct='%1.1f%%')
    plt.title('Sentiment Distribution')

    img = io.BytesIO()
    plt.savefig(img, format='png', bbox_inches='tight')
    img.seek(0)
    plt.close()

    return base64.b64encode(img.getvalue()).decode()


def generate_engagement_chart(df):
    plt.figure(figsize=(10, 6))
    plt.bar(df.index, df['likes'], alpha=0.7, label='Likes')
    plt.bar(df.index, df['shares'], alpha=0.7, label='Shares')
    plt.xlabel('Posts')
    plt.ylabel('Count')
    plt.title('Engagement Metrics')
    plt.legend()

    img = io.BytesIO()
    plt.savefig(img, format='png', bbox_inches='tight')
    img.seek(0)
    plt.close()

    return base64.b64encode(img.getvalue()).decode()


def generate_wordcloud(df):
    text = ' '.join(df['text'])
    wordcloud = WordCloud(width=800, height=400, background_color='white').generate(text)

    plt.figure(figsize=(10, 5))
    plt.imshow(wordcloud, interpolation='bilinear')
    plt.axis('off')
    plt.title('Word Cloud of Posts')

    img = io.BytesIO()
    plt.savefig(img, format='png', bbox_inches='tight')
    img.seek(0)
    plt.close()

    return base64.b64encode(img.getvalue()).decode()