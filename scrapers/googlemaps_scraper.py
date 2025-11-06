"""
Google Maps Scraper - Simulated scraper for Google Maps data
For MVP, this simulates scraping results
"""
from base_scraper import BaseScraper
from typing import List, Dict, Any, Callable, Optional
import random
import time

class GoogleMapsScraper(BaseScraper):
    """Scraper for Google Maps data"""
    
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """
        Scrape Google Maps data
        
        Supported data types:
        - reviews: Business reviews
        - businesses: Business listings
        - places: Place information
        """
        # Validate parameters
        if data_type == 'reviews':
            self.validate_params(['query', 'location'], search_params)
        elif data_type == 'businesses':
            self.validate_params(['query', 'location'], search_params)
        else:
            self.validate_params(['query'], search_params)
        
        # Simulate scraping progress
        if progress_callback:
            for i in range(0, 101, 20):
                progress_callback(i)
                time.sleep(0.5)
        
        # Generate simulated results
        results = []
        limit = search_params.get('limit', 10)
        
        if data_type == 'reviews':
            results = self._scrape_reviews(search_params, limit)
        elif data_type == 'businesses':
            results = self._scrape_businesses(search_params, limit)
        elif data_type == 'places':
            results = self._scrape_places(search_params, limit)
        else:
            raise ValueError(f"Unsupported data type: {data_type}")
        
        if progress_callback:
            progress_callback(100)
        
        return results
    
    def _scrape_reviews(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape reviews (simulated)"""
        results = []
        business_names = [
            "Joe's Pizza", "The Coffee House", "Mama's Restaurant",
            "Tech Solutions Inc", "Green Garden Cafe", "City Bookstore"
        ]
        
        for i in range(limit):
            results.append({
                'id': f"review_{i+1}",
                'business_name': random.choice(business_names),
                'reviewer_name': f"User {random.randint(1, 100)}",
                'rating': random.randint(1, 5),
                'review_text': f"Sample review text for {params.get('query', 'business')}",
                'date': f"2024-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
                'location': params.get('location', 'Unknown')
            })
        
        return results
    
    def _scrape_businesses(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape businesses (simulated)"""
        results = []
        categories = ['Restaurant', 'Cafe', 'Store', 'Service', 'Office']
        
        for i in range(limit):
            results.append({
                'id': f"business_{i+1}",
                'name': f"{params.get('query', 'Business')} #{i+1}",
                'category': random.choice(categories),
                'address': f"{random.randint(1, 999)} Main St, {params.get('location', 'City')}",
                'phone': f"+1-{random.randint(200,999)}-{random.randint(100,999)}-{random.randint(1000,9999)}",
                'rating': round(random.uniform(3.0, 5.0), 1),
                'reviews_count': random.randint(10, 500),
                'website': f"https://example.com/business{i+1}",
                'coordinates': {
                    'lat': round(random.uniform(40.0, 41.0), 6),
                    'lng': round(random.uniform(-74.0, -73.0), 6)
                }
            })
        
        return results
    
    def _scrape_places(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape places (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"place_{i+1}",
                'name': f"{params.get('query', 'Place')} #{i+1}",
                'type': random.choice(['restaurant', 'cafe', 'store', 'park', 'museum']),
                'address': f"{random.randint(1, 999)} Street, {params.get('location', 'City')}",
                'rating': round(random.uniform(3.5, 5.0), 1),
                'price_level': random.randint(1, 4),
                'open_now': random.choice([True, False])
            })
        
        return results

