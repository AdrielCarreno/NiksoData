"""
Instagram Scraper - Simulated scraper for Instagram data
"""
from base_scraper import BaseScraper
from typing import List, Dict, Any, Callable, Optional
import random
import time

class InstagramScraper(BaseScraper):
    """Scraper for Instagram data"""
    
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """Scrape Instagram data (simulated)"""
        self.validate_params(['query'], search_params)
        
        if progress_callback:
            for i in range(0, 101, 15):
                progress_callback(i)
                time.sleep(0.5)
        
        limit = search_params.get('limit', 10)
        
        if data_type == 'posts':
            results = self._scrape_posts(search_params, limit)
        elif data_type == 'users':
            results = self._scrape_users(search_params, limit)
        else:
            raise ValueError(f"Unsupported data type: {data_type}")
        
        if progress_callback:
            progress_callback(100)
        
        return results
    
    def _scrape_posts(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape posts (simulated)"""
        results = []
        hashtags = ['#travel', '#food', '#photography', '#art', '#nature']
        
        for i in range(limit):
            results.append({
                'id': f"post_{i+1}",
                'username': f"user_{random.randint(1, 100)}",
                'caption': f"Sample post about {params.get('query')} {random.choice(hashtags)}",
                'likes': random.randint(10, 10000),
                'comments': random.randint(0, 500),
                'timestamp': f"2024-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
                'url': f"https://instagram.com/p/post_{i+1}"
            })
        
        return results
    
    def _scrape_users(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape users (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"user_{i+1}",
                'username': f"{params.get('query')}_user_{i+1}",
                'full_name': f"User {i+1}",
                'followers': random.randint(100, 1000000),
                'following': random.randint(50, 5000),
                'posts': random.randint(10, 5000),
                'is_verified': random.choice([True, False]),
                'bio': f"Sample bio for {params.get('query')}"
            })
        
        return results

