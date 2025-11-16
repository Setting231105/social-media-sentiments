# Script để khởi tạo database mẫu - /scripts/init_api_cache.py
"""
Initialize sample API cache data for testing.
"""

from cache.api_responses import APICacheManager
from datetime import datetime, timedelta
import json


def init_sample_cache():
    """Initialize sample cache data."""
    cache_mgr = APICacheManager()

    # Sample Twitter API responses
    sample_tweets = {
        'tweets': [
            {'id': '123', 'text': 'Great product!', 'user': 'user1'},
            {'id': '124', 'text': 'Amazing service', 'user': 'user2'}
        ],
        'meta': {'count': 2, 'timestamp': datetime.now().isoformat()}
    }

    sample_user_data = {
        'user': {
            'id': 'user123',
            'name': 'John Doe',
            'followers_count': 1500
        }
    }

    # Cache sample data
    cache_mgr.store_response(
        endpoint='twitter_api/v2/tweets/search',
        params={'query': 'ourproduct', 'max_results': 100},
        data=sample_tweets,
        expiry_hours=24
    )

    cache_mgr.store_response(
        endpoint='twitter_api/v2/users/user123',
        params={'user.fields': 'created_at,description'},
        data=sample_user_data,
        expiry_hours=12
    )

    print("✅ Sample API cache initialized")

    # Show stats
    stats = cache_mgr.get_cache_stats()
    print(f"Cache entries: {stats['total_entries']}")
    print(f"Database size: {stats['database_size_mb']} MB")


if __name__ == "__main__":
    init_sample_cache()