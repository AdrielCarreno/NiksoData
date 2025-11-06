"""
Scraper Manager - Manages scraping jobs and their lifecycle
"""
import os
import json
import time
from datetime import datetime
from typing import Dict, Optional
from googlemaps_scraper import GoogleMapsScraper
from instagram_scraper import InstagramScraper
from tiktok_scraper import TikTokScraper
from facebook_scraper import FacebookScraper
from youtube_scraper import YouTubeScraper
from linkedin_scraper import LinkedInScraper
from utils.storage import StorageManager
from utils.api_client import APIClient

class ScraperManager:
    """Manages scraping jobs"""
    
    def __init__(self):
        self.jobs: Dict[str, dict] = {}
        self.scrapers = {
            'googlemaps': GoogleMapsScraper,
            'instagram': InstagramScraper,
            'tiktok': TikTokScraper,
            'facebook': FacebookScraper,
            'youtube': YouTubeScraper,
            'linkedin': LinkedInScraper
        }
        self.storage = StorageManager()
        self.api_client = APIClient()
    
    def run_scraper(self, job_id: str, project_id: str, source: str, 
                    data_type: str, search_params: dict):
        """Run a scraper in a separate thread"""
        try:
            # Initialize job
            self.jobs[job_id] = {
                'jobId': job_id,
                'projectId': project_id,
                'status': 'running',
                'progress': 0,
                'startedAt': datetime.now().isoformat(),
                'source': source,
                'dataType': data_type,
                'searchParams': search_params,
                'results': None,
                'error': None
            }
            
            # Get scraper class
            scraper_class = self.scrapers.get(source)
            if not scraper_class:
                raise ValueError(f'Unknown source: {source}')
            
            # Initialize scraper
            scraper = scraper_class()
            
            # Update progress callback
            def update_progress(progress: int):
                if job_id in self.jobs:
                    self.jobs[job_id]['progress'] = progress
                    self.api_client.update_project_status(
                        project_id, 'running', progress
                    )
            
            # Run scraper
            results = scraper.scrape(data_type, search_params, update_progress)
            
            # Save results
            results_url = self.storage.save_results(project_id, results)
            
            # Update job
            self.jobs[job_id].update({
                'status': 'completed',
                'progress': 100,
                'completedAt': datetime.now().isoformat(),
                'results': results_url,
                'resultsCount': len(results) if isinstance(results, list) else 0
            })
            
            # Notify backend
            self.api_client.update_project_completed(
                project_id, results_url, len(results) if isinstance(results, list) else 0
            )
            
        except Exception as e:
            # Update job with error
            if job_id in self.jobs:
                self.jobs[job_id].update({
                    'status': 'failed',
                    'error': str(e),
                    'completedAt': datetime.now().isoformat()
                })
            
            # Notify backend
            self.api_client.update_project_failed(project_id, str(e))
    
    def get_job_status(self, job_id: str) -> Optional[dict]:
        """Get job status"""
        return self.jobs.get(job_id)
    
    def get_job_results(self, job_id: str) -> Optional[dict]:
        """Get job results"""
        job = self.jobs.get(job_id)
        if not job:
            return None
        
        if job['status'] != 'completed':
            return {'error': 'Job not completed yet'}
        
        # Load results from storage
        results = self.storage.load_results(job['results'])
        return {
            'jobId': job_id,
            'results': results,
            'resultsCount': job.get('resultsCount', 0)
        }
    
    def cancel_job(self, job_id: str) -> bool:
        """Cancel a job"""
        if job_id not in self.jobs:
            return False
        
        job = self.jobs[job_id]
        if job['status'] not in ['queued', 'running']:
            return False
        
        job['status'] = 'cancelled'
        job['completedAt'] = datetime.now().isoformat()
        
        return True

