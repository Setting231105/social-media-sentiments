#!/usr/bin/env python3
"""
Generate Sentiment Analysis Charts

This script creates all chart visualizations for sentiment analysis results:
- model_comparison.png
- platform_analysis.png
- sentiment_pie.png
"""

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from pathlib import Path
import seaborn as sns
from datetime import datetime

# Set style
plt.style.use('seaborn-v0_8')
sns.set_palette("husl")


class ChartGenerator:
    def __init__(self):
        self.output_dir = Path('sentiment_results/visualizations/charts')
        self.output_dir.mkdir(parents=True, exist_ok=True)

        # Color schemes
        self.sentiment_colors = {
            'positive': '#2E8B57',  # Sea Green
            'negative': '#DC143C',  # Crimson
            'neutral': '#1E90FF'  # Dodger Blue
        }

        self.platform_colors = {
            'twitter': '#1DA1F2',
            'facebook': '#1877F2',
            'instagram': '#E4405F'
        }

        self.model_colors = {
            'transformer': '#8A2BE2',
            'sklearn': '#20B2AA',
            'textblob': '#FFD700',
            'vader': '#FF69B4',
            'ensemble': '#FF8C00'
        }

    def generate_model_comparison(self):
        """Generate model performance comparison chart."""
        # Sample performance data
        models = ['Transformer', 'Sklearn SVM', 'TextBlob', 'VADER', 'Ensemble']
        accuracy = [0.912, 0.872, 0.723, 0.678, 0.931]
        precision = [0.905, 0.861, 0.698, 0.645, 0.918]
        recall = [0.912, 0.872, 0.723, 0.678, 0.924]
        f1_scores = [0.908, 0.865, 0.705, 0.654, 0.921]

        x = np.arange(len(models))
        width = 0.2

        fig, ax = plt.subplots(figsize=(14, 8))

        # Create bars
        bars1 = ax.bar(x - 1.5 * width, accuracy, width, label='Accuracy',
                       color='#4CAF50', alpha=0.9, edgecolor='black', linewidth=0.5)
        bars2 = ax.bar(x - 0.5 * width, precision, width, label='Precision',
                       color='#2196F3', alpha=0.9, edgecolor='black', linewidth=0.5)
        bars3 = ax.bar(x + 0.5 * width, recall, width, label='Recall',
                       color='#FF9800', alpha=0.9, edgecolor='black', linewidth=0.5)
        bars4 = ax.bar(x + 1.5 * width, f1_scores, width, label='F1-Score',
                       color='#9C27B0', alpha=0.9, edgecolor='black', linewidth=0.5)

        # Customize chart
        ax.set_xlabel('Machine Learning Models', fontsize=12, fontweight='bold')
        ax.set_ylabel('Performance Scores', fontsize=12, fontweight='bold')
        ax.set_title('Sentiment Analysis Model Performance Comparison\n',
                     fontsize=16, fontweight='bold', pad=20)
        ax.set_xticks(x)
        ax.set_xticklabels(models, fontsize=11, fontweight='bold')
        ax.set_ylim(0, 1.0)
        ax.grid(True, alpha=0.3, axis='y')
        ax.legend(bbox_to_anchor=(1.05, 1), loc='upper left', frameon=True,
                  fancybox=True, shadow=True)

        # Add value labels on bars
        for bars in [bars1, bars2, bars3, bars4]:
            for bar in bars:
                height = bar.get_height()
                ax.annotate(f'{height:.3f}',
                            xy=(bar.get_x() + bar.get_width() / 2, height),
                            xytext=(0, 3),
                            textcoords="offset points",
                            ha='center', va='bottom', fontsize=9, fontweight='bold')

        # Add annotations
        ax.text(0.02, 0.98, 'Ensemble model shows best performance',
                transform=ax.transAxes, fontsize=10, style='italic',
                bbox=dict(boxstyle="round,pad=0.3", facecolor='lightyellow', alpha=0.7))

        plt.tight_layout()
        plt.savefig(self.output_dir / 'model_comparison.png', dpi=300,
                    bbox_inches='tight', facecolor='white')
        plt.close()

        print("✅ Generated model_comparison.png")

    def generate_platform_analysis(self):
        """Generate platform sentiment analysis chart."""
        platforms = ['Twitter', 'Facebook', 'Instagram']

        # Sample platform sentiment data
        positive_pct = [45.9, 51.6, 57.5]
        negative_pct = [29.0, 23.1, 16.3]
        neutral_pct = [25.1, 25.3, 26.2]

        x = np.arange(len(platforms))
        width = 0.25

        fig, ax = plt.subplots(figsize=(12, 7))

        # Create stacked bars
        ax.bar(x, positive_pct, width, label='Positive',
               color=self.sentiment_colors['positive'], alpha=0.9,
               edgecolor='black', linewidth=0.5)
        ax.bar(x, neutral_pct, width, label='Neutral',
               color=self.sentiment_colors['neutral'], alpha=0.9,
               edgecolor='black', linewidth=0.5, bottom=positive_pct)
        ax.bar(x, negative_pct, width, label='Negative',
               color=self.sentiment_colors['negative'], alpha=0.9,
               edgecolor='black', linewidth=0.5,
               bottom=np.array(positive_pct) + np.array(neutral_pct))

        # Customize chart
        ax.set_xlabel('Social Media Platforms', fontsize=12, fontweight='bold')
        ax.set_ylabel('Sentiment Distribution (%)', fontsize=12, fontweight='bold')
        ax.set_title('Sentiment Analysis by Platform\n',
                     fontsize=16, fontweight='bold', pad=20)
        ax.set_xticks(x)
        ax.set_xticklabels(platforms, fontsize=11, fontweight='bold')
        ax.set_ylim(0, 100)
        ax.grid(True, alpha=0.3, axis='y')
        ax.legend(bbox_to_anchor=(1.05, 1), loc='upper left', frameon=True,
                  fancybox=True, shadow=True)

        # Add value annotations
        for i, (p, n, neg) in enumerate(zip(positive_pct, neutral_pct, negative_pct)):
            ax.text(i, p / 2, f'{p:.1f}%', ha='center', va='center',
                    fontweight='bold', fontsize=10, color='white')
            ax.text(i, p + n / 2, f'{n:.1f}%', ha='center', va='center',
                    fontweight='bold', fontsize=10, color='white')
            ax.text(i, p + n + neg / 2, f'{neg:.1f}%', ha='center', va='center',
                    fontweight='bold', fontsize=10, color='white')

        # Add insights
        ax.text(0.02, 0.98, 'Instagram shows most positive sentiment',
                transform=ax.transAxes, fontsize=10, style='italic',
                bbox=dict(boxstyle="round,pad=0.3", facecolor='lightgreen', alpha=0.7))

        plt.tight_layout()
        plt.savefig(self.output_dir / 'platform_analysis.png', dpi=300,
                    bbox_inches='tight', facecolor='white')
        plt.close()

        print("✅ Generated platform_analysis.png")

    def generate_sentiment_pie(self):
        """Generate overall sentiment distribution pie chart."""
        # Sample sentiment distribution
        labels = ['Positive 😊', 'Negative 😞', 'Neutral 😐']
        sizes = [49.7, 28.1, 22.2]
        colors = [self.sentiment_colors['positive'],
                  self.sentiment_colors['negative'],
                  self.sentiment_colors['neutral']]
        explode = (0.1, 0, 0)  # Explode positive slice

        fig, ax = plt.subplots(figsize=(10, 8))

        # Create pie chart
        wedges, texts, autotexts = ax.pie(sizes, explode=explode, labels=labels,
                                          colors=colors, autopct='%1.1f%%',
                                          shadow=True, startangle=90,
                                          textprops={'fontsize': 12, 'fontweight': 'bold'})

        # Customize autopct texts
        for autotext in autotexts:
            autotext.set_color('white')
            autotext.set_fontweight('bold')
            autotext.set_fontsize(11)

        # Equal aspect ratio ensures pie is drawn as circle
        ax.set_title('Overall Sentiment Distribution\n(All Platforms Combined)\n',
                     fontsize=16, fontweight='bold', pad=20)

        # Add annotation box
        total_posts = 4000
        annotation_text = f"""
        Total Posts Analyzed: {total_posts:,}
        Positive: {sizes[0]:.1f}%
        Negative: {sizes[1]:.1f}% 
        Neutral: {sizes[2]:.1f}%

        Period: Last 30 days
        """

        ax.text(1.3, 0.5, annotation_text, transform=ax.transAxes, fontsize=11,
                bbox=dict(boxstyle="round,pad=0.5", facecolor='lightblue',
                          alpha=0.7, edgecolor='black'))

        plt.tight_layout()
        plt.savefig(self.output_dir / 'sentiment_pie.png', dpi=300,
                    bbox_inches='tight', facecolor='white')
        plt.close()

        print("✅ Generated sentiment_pie.png")

    def generate_all_charts(self):
        """Generate all chart visualizations."""
        print("🚀 Generating sentiment analysis charts...")
        print(f"📅 {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("-" * 50)

        self.generate_model_comparison()
        self.generate_platform_analysis()
        self.generate_sentiment_pie()

        print("-" * 50)
        print("🎉 All charts generated successfully!")
        print(f"📁 Location: {self.output_dir}")


if __name__ == "__main__":
    generator = ChartGenerator()
    generator.generate_all_charts()