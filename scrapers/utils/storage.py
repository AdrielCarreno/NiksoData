"""
Storage Manager - Handles saving and loading results
Supports local filesystem and AWS S3
"""
import os
import json
import boto3
from datetime import datetime
from typing import List, Dict, Any

class StorageManager:
    """Manages storage of scraping results"""
    
    def __init__(self):
        self.use_s3 = os.getenv('AWS_ACCESS_KEY_ID') is not None
        self.local_storage_path = os.path.join(os.path.dirname(__file__), '../../results')
        
        # Create local storage directory
        os.makedirs(self.local_storage_path, exist_ok=True)
        
        # Initialize S3 if configured
        if self.use_s3:
            self.s3_client = boto3.client(
                's3',
                aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
                aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
                region_name=os.getenv('AWS_REGION', 'us-east-1')
            )
            self.s3_bucket = os.getenv('AWS_S3_BUCKET', 'datanikso-results')
    
    def save_results(self, project_id: str, results: List[Dict[str, Any]]) -> str:
        """Save results and return URL/path"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{project_id}_{timestamp}.json"
        
        if self.use_s3:
            # Save to S3
            s3_key = f"results/{filename}"
            self.s3_client.put_object(
                Bucket=self.s3_bucket,
                Key=s3_key,
                Body=json.dumps(results, indent=2),
                ContentType='application/json'
            )
            return f"s3://{self.s3_bucket}/{s3_key}"
        else:
            # Save locally
            filepath = os.path.join(self.local_storage_path, filename)
            with open(filepath, 'w', encoding='utf-8') as f:
                json.dump(results, f, indent=2, ensure_ascii=False)
            return f"results/{filename}"
    
    def load_results(self, results_url: str) -> List[Dict[str, Any]]:
        """Load results from storage"""
        if results_url.startswith('s3://'):
            # Load from S3
            s3_path = results_url.replace(f's3://{self.s3_bucket}/', '')
            response = self.s3_client.get_object(
                Bucket=self.s3_bucket,
                Key=s3_path
            )
            return json.loads(response['Body'].read().decode('utf-8'))
        else:
            # Load from local filesystem
            filepath = os.path.join(self.local_storage_path, results_url.replace('results/', ''))
            with open(filepath, 'r', encoding='utf-8') as f:
                return json.load(f)

