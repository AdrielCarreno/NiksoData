"""
LinkedIn Scraper - Simulated scraper for LinkedIn data
"""
from base_scraper import BaseScraper
from typing import List, Dict, Any, Callable, Optional
import random
import time

class LinkedInScraper(BaseScraper):
    """Scraper for LinkedIn data"""
    
    def scrape(self, data_type: str, search_params: dict, 
               progress_callback: Optional[Callable[[int], None]] = None) -> List[Dict[str, Any]]:
        """Scrape LinkedIn data (simulated)"""
        self.validate_params(['query'], search_params)
        
        if progress_callback:
            for i in range(0, 101, 8):
                progress_callback(i)
                time.sleep(0.5)
        
        limit = search_params.get('limit', 10)
        
        if data_type == 'profiles':
            results = self._scrape_profiles(search_params, limit)
        elif data_type == 'companies':
            results = self._scrape_companies(search_params, limit)
        elif data_type == 'jobs':
            results = self._scrape_jobs(search_params, limit)
        else:
            raise ValueError(f"Unsupported data type: {data_type}")
        
        if progress_callback:
            progress_callback(100)
        
        return results
    
    def _scrape_profiles(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape profiles (simulated)"""
        results = []
        titles = ['Software Engineer', 'Marketing Manager', 'Data Analyst', 'Product Manager', 'CEO']
        
        for i in range(limit):
            results.append({
                'id': f"profile_{i+1}",
                'name': f"Person {i+1}",
                'headline': random.choice(titles),
                'company': f"Company {random.randint(1, 50)}",
                'location': random.choice(['New York', 'San Francisco', 'London', 'Berlin']),
                'connections': random.randint(100, 5000),
                'experience': random.randint(1, 20),
                'education': random.choice(['University A', 'University B', 'University C']),
                'url': f"https://linkedin.com/in/profile_{i+1}"
            })
        
        return results
    
    def _scrape_companies(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape companies (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"company_{i+1}",
                'name': f"{params.get('query')} Company {i+1}",
                'industry': random.choice(['Technology', 'Finance', 'Healthcare', 'Retail']),
                'employees': random.randint(10, 10000),
                'location': random.choice(['New York', 'San Francisco', 'London']),
                'description': f"Company description for {params.get('query')}",
                'website': f"https://company{i+1}.com",
                'url': f"https://linkedin.com/company/company_{i+1}"
            })
        
        return results
    
    def _scrape_jobs(self, params: dict, limit: int) -> List[Dict[str, Any]]:
        """Scrape jobs (simulated)"""
        results = []
        
        for i in range(limit):
            results.append({
                'id': f"job_{i+1}",
                'title': f"{params.get('query')} Position {i+1}",
                'company': f"Company {random.randint(1, 50)}",
                'location': random.choice(['Remote', 'New York', 'San Francisco', 'London']),
                'type': random.choice(['Full-time', 'Part-time', 'Contract']),
                'posted_date': f"2024-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
                'applicants': random.randint(10, 500),
                'description': f"Job description for {params.get('query')}",
                'url': f"https://linkedin.com/jobs/view/{i+1}"
            })
        
        return results

