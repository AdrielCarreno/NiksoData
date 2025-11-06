# DataNikso Scrapers

Python-based scraping engine for DataNikso platform.

## Structure

- `api_server.py` - Flask API server for scraper communication
- `scraper_manager.py` - Manages scraping jobs
- `base_scraper.py` - Base class for all scrapers
- `*_scraper.py` - Individual scraper implementations
- `utils/` - Utility modules (storage, API client)

## Running the Scraper API

```bash
# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Run API server
python api_server.py
```

The API server will run on port 8000 by default.

## Adding a New Scraper

1. Create a new file `your_source_scraper.py`
2. Inherit from `BaseScraper`
3. Implement the `scrape()` method
4. Add to `scraper_manager.py` imports and `scrapers` dict

Example:

```python
from base_scraper import BaseScraper

class YourSourceScraper(BaseScraper):
    def scrape(self, data_type, search_params, progress_callback=None):
        # Your scraping logic here
        results = []
        # ... scraping code ...
        return results
```

## Testing

For MVP, scrapers return simulated data. To implement real scraping:

1. Use Playwright for JavaScript-heavy sites
2. Use Requests + BeautifulSoup for static content
3. Implement proxy rotation for rate limiting
4. Add error handling and retries
5. Respect robots.txt and rate limits

## Notes

- All scrapers should respect rate limits
- Use proxies for production scraping
- Implement proper error handling
- Log all scraping activities
- Store results in S3 or local filesystem

