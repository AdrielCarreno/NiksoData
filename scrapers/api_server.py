"""
Flask API server for scrapers
Handles communication between backend and Python scrapers
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
import uuid
import threading
from scraper_manager import ScraperManager

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize scraper manager
scraper_manager = ScraperManager()

# API Key validation
API_KEY = os.getenv('API_KEY', 'default_api_key')

def require_api_key(f):
    """Decorator to require API key"""
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('Authorization', '').replace('Bearer ', '')
        if api_key != API_KEY:
            return jsonify({'error': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok'})


@app.route('/api/scrape/start', methods=['POST'])
@require_api_key
def start_scrape():
    """Start a new scraping job"""
    try:
        data = request.json
        project_id = data.get('projectId')
        source = data.get('source')
        data_type = data.get('dataType')
        search_params = data.get('searchParams', {})
        
        if not all([project_id, source, data_type]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Start scraper in background thread
        job_id = str(uuid.uuid4())
        thread = threading.Thread(
            target=scraper_manager.run_scraper,
            args=(job_id, project_id, source, data_type, search_params)
        )
        thread.daemon = True
        thread.start()
        
        return jsonify({
            'jobId': job_id,
            'status': 'queued',
            'message': 'Scraping job started'
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/scrape/status/<job_id>', methods=['GET'])
@require_api_key
def get_status(job_id):
    """Get scraping job status"""
    try:
        status = scraper_manager.get_job_status(job_id)
        if not status:
            return jsonify({'error': 'Job not found'}), 404
        
        return jsonify(status), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/scrape/results/<job_id>', methods=['GET'])
@require_api_key
def get_results(job_id):
    """Get scraping job results"""
    try:
        results = scraper_manager.get_job_results(job_id)
        if not results:
            return jsonify({'error': 'Results not found'}), 404
        
        return jsonify(results), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/scrape/cancel/<job_id>', methods=['POST'])
@require_api_key
def cancel_scrape(job_id):
    """Cancel a scraping job"""
    try:
        success = scraper_manager.cancel_job(job_id)
        if not success:
            return jsonify({'error': 'Job not found or cannot be cancelled'}), 404
        
        return jsonify({'message': 'Job cancelled'}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('SCRAPER_PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=True)

