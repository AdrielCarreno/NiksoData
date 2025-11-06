"""
Facebook Scraper - Simulated scraper for Facebook data
"""
from base_scraper import BaseScraper
from typing import List, Dict, Any, Callable, Optional
import random
import time

class FacebookScraper(BaseScraper):
    """Scraper for Facebook data"""
    
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """Scrape Facebook data (simulated)"""
        self.validate_params(['query'], search_params)
        
        if progress_callback:
            for i in range(0, 101, 18):
                progress_callback(i)
                time.sleep(0.5)
        
        limit = search_params.get('limit', 10)
        
        if data_type == 'posts':
            results = self._scrape_posts(search_params, limit)
        elif data_type == 'pages':
            results = self._scrape_pages(search_params, limit)
        else:
            raise ValueError(f"Unsupported data type: {data_type}")
        
        if progress_callback:
            progress_callback(100)
        
        return results
    
    def _scrape_posts(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape posts (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"post_{i+1}",
                'page_name': f"{params.get('query')} Page",
                'content': f"Sample Facebook post about {params.get('query')}",
                'likes': random.randint(10, 50000),
                'comments': random.randint(0, 5000),
                'shares': random.randint(0, 10000),
                'timestamp': f"2024-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
                'url': f"https://facebook.com/post/{i+1}"
            })
        
        return results
    
    def _scrape_pages(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape pages (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"page_{i+1}",
                'name': f"{params.get('query')} Page {i+1}",
                'category': random.choice(['Business', 'Organization', 'Brand', 'Public Figure']),
                'likes': random.randint(1000, 1000000),
                'followers': random.randint(500, 500000),
                'about': f"Information about {params.get('query')}",
                'website': f"https://example.com/page{i+1}",
                'location': random.choice(['New York', 'Los Angeles', 'Chicago', 'Miami'])
            })
        
        return results

