"""
YouTube Scraper - Simulated scraper for YouTube data
"""
from base_scraper import BaseScraper
from typing import List, Dict, Any, Callable, Optional
import random
import time

class YouTubeScraper(BaseScraper):
    """Scraper for YouTube data"""
    
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """Scrape YouTube data (simulated)"""
        self.validate_params(['query'], search_params)
        
        if progress_callback:
            for i in range(0, 101, 10):
                progress_callback(i)
                time.sleep(0.5)
        
        limit = search_params.get('limit', 10)
        
        if data_type == 'videos':
            results = self._scrape_videos(search_params, limit)
        elif data_type == 'channels':
            results = self._scrape_channels(search_params, limit)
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
                'title': f"{params.get('query')} - Video {i+1}",
                'channel': f"Channel {random.randint(1, 100)}",
                'views': random.randint(1000, 10000000),
                'likes': random.randint(10, 500000),
                'comments': random.randint(0, 50000),
                'duration': f"{random.randint(1, 30)}:{random.randint(10, 59)}",
                'published_date': f"2024-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
                'description': f"Video description about {params.get('query')}",
                'url': f"https://youtube.com/watch?v=video_{i+1}"
            })
        
        return results
    
    def _scrape_channels(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape channels (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"channel_{i+1}",
                'name': f"{params.get('query')} Channel {i+1}",
                'subscribers': random.randint(1000, 10000000),
                'videos': random.randint(50, 5000),
                'total_views': random.randint(100000, 100000000),
                'created_date': f"2020-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
                'description': f"Channel about {params.get('query')}",
                'url': f"https://youtube.com/channel/{i+1}"
            })
        
        return results

