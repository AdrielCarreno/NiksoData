const axios = require('axios');
const logger = require('../utils/logger');

const SCRAPER_API_URL = process.env.SCRAPER_API_URL || 'http://localhost:8000';
const SCRAPER_API_KEY = process.env.SCRAPER_API_KEY;

/**
 * Start a scraping job via Python scraper API
 */
const startScraping = async (projectId, source, dataType, searchParams) => {
  try {
    const response = await axios.post(
      `${SCRAPER_API_URL}/api/scrape/start`,
      {
        projectId,
        source,
        dataType,
        searchParams
      },
      {
        headers: {
          'Authorization': `Bearer ${SCRAPER_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000
      }
    );
    
    return response.data;
  } catch (error) {
    logger.error('Error starting scraper:', error);
    throw new Error(`Failed to start scraper: ${error.message}`);
  }
};

/**
 * Get scraping job status
 */
const getScrapingStatus = async (jobId) => {
  try {
    const response = await axios.get(
      `${SCRAPER_API_URL}/api/scrape/status/${jobId}`,
      {
        headers: {
          'Authorization': `Bearer ${SCRAPER_API_KEY}`
        }
      }
    );
    
    return response.data;
  } catch (error) {
    logger.error('Error getting scraper status:', error);
    throw new Error(`Failed to get scraper status: ${error.message}`);
  }
};

/**
 * Get scraping results
 */
const getScrapingResults = async (jobId) => {
  try {
    const response = await axios.get(
      `${SCRAPER_API_URL}/api/scrape/results/${jobId}`,
      {
        headers: {
          'Authorization': `Bearer ${SCRAPER_API_KEY}`
        }
      }
    );
    
    return response.data;
  } catch (error) {
    logger.error('Error getting scraper results:', error);
    throw new Error(`Failed to get scraper results: ${error.message}`);
  }
};

/**
 * Cancel a scraping job
 */
const cancelScraping = async (jobId) => {
  try {
    const response = await axios.post(
      `${SCRAPER_API_URL}/api/scrape/cancel/${jobId}`,
      {},
      {
        headers: {
          'Authorization': `Bearer ${SCRAPER_API_KEY}`
        }
      }
    );
    
    return response.data;
  } catch (error) {
    logger.error('Error cancelling scraper:', error);
    throw new Error(`Failed to cancel scraper: ${error.message}`);
  }
};

module.exports = {
  startScraping,
  getScrapingStatus,
  getScrapingResults,
  cancelScraping
};

