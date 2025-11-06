"""
API Client - Communicates with backend API
"""
import os
import requests
from typing import Optional

class APIClient:
    """Client for backend API communication"""
    
    def __init__(self):
        self.api_url = os.getenv('API_URL', 'http://localhost:3001/api')
        self.api_key = os.getenv('API_KEY', 'default_api_key')
        self.headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json'
        }
    
    def update_project_status(self, project_id: str, status: str, progress: int):
        """Update project status (internal API call)"""
        # This would typically be called via internal API
        # For now, we'll just log it
        print(f"Project {project_id}: {status} - {progress}%")
    
    def update_project_completed(self, project_id: str, results_url: str, results_count: int):
        """Notify backend that project is completed"""
        try:
            # This would be an internal API endpoint
            # For MVP, we'll update via direct DB or internal API
            print(f"Project {project_id} completed: {results_count} results at {results_url}")
        except Exception as e:
            print(f"Error updating project status: {e}")
    
    def update_project_failed(self, project_id: str, error_message: str):
        """Notify backend that project failed"""
        try:
            print(f"Project {project_id} failed: {error_message}")
        except Exception as e:
            print(f"Error updating project status: {e}")

