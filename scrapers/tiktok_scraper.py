"""
TikTok Scraper - Simulated scraper for TikTok data
"""
from base_scraper import BaseScraper
from typing import List, Dict, Any, Callable, Optional
import random
import time

class TikTokScraper(BaseScraper):
    """Scraper for TikTok data"""
    
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """Scrape TikTok data (simulated)"""
        self.validate_params(['query'], search_params)
        
        if progress_callback:
            for i in range(0, 101, 12):
                progress_callback(i)
                time.sleep(0.5)
        
        limit = search_params.get('limit', 10)
        
        if data_type == 'videos':
            results = self._scrape_videos(search_params, limit)
        elif data_type == 'users':
            results = self._scrape_users(search_params, limit)
        else:
            raise ValueError(f"Unsupported data type: {data_type}")
        
        if progress_callback:
            progress_callback(100)
        
        return results
    
    def _scrape_videos(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape videos (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"video_{i+1}",
                'username': f"user_{random.randint(1, 100)}",
                'description': f"TikTok video about {params.get('query')}",
                'likes': random.randint(100, 1000000),
                'comments': random.randint(10, 10000),
                'shares': random.randint(5, 50000),
                'views': random.randint(1000, 10000000),
                'duration': random.randint(15, 60),
                'hashtags': [f"#{params.get('query')}", '#viral', '#fyp'],
                'url': f"https://tiktok.com/@user/video/{i+1}"
            })
        
        return results
    
    def _scrape_users(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape users (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"user_{i+1}",
                'username': f"{params.get('query')}_user_{i+1}",
                'display_name': f"User {i+1}",
                'followers': random.randint(1000, 5000000),
                'following': random.randint(100, 10000),
                'likes': random.randint(10000, 10000000),
                'videos': random.randint(50, 5000),
                'is_verified': random.choice([True, False]),
                'bio': f"TikTok creator focused on {params.get('query')}"
            })
        
        return results

