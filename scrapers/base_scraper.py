"""
Base Scraper Class - Abstract base class for all scrapers
"""
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Callable, Optional
import time

class BaseScraper(ABC):
    """Base class for all scrapers"""
    
    def __init__(self):
        self.name = self.__class__.__name__
        self.proxy_enabled = False
        self.proxy_config = None
    
    @abstractmethod
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """
        Main scraping method
        
        Args:
            data_type: Type of data to scrape (e.g., 'reviews', 'users', 'posts')
            search_params: Search parameters specific to the source
            progress_callback: Optional callback function to report progress (0-100)
        
        Returns:
            List of dictionaries containing scraped data
        """
        pass
    
    def setup_proxy(self, proxy_config: dict):
        """Setup proxy configuration"""
        self.proxy_enabled = True
        self.proxy_config = proxy_config
    
    def simulate_progress(self, progress_callback: Optional[Callable[[int], None]], 
                         duration: int = 10):
        """Simulate progress for testing"""
        if progress_callback:
            for i in range(0, 101, 10):
                progress_callback(i)
                time.sleep(duration / 10)
    
    def validate_params(self, required_params: List[str], search_params: dict):
        """Validate required parameters"""
        missing = [p for p in required_params if p not in search_params]
        if missing:
            raise ValueError(f"Missing required parameters: {', '.join(missing)}")

