const { Project, ScrapeJob } = require('../models');
const { startScraping, getScrapingStatus, cancelScraping } = require('../services/scraper.service');
const { deductCredits } = require('../services/credit.service');
const logger = require('../utils/logger');

// Credit costs per source (configurable)
const CREDIT_COSTS = {
  instagram: 10,
  tiktok: 10,
  facebook: 10,
  googlemaps: 5,
  youtube: 8,
  linkedin: 15
};

/**
 * Start scraping job
 */
const startScrape = async (req, res) => {
  try {
    const { projectId } = req.body;
    
    const project = await Project.findOne({
      where: {
        id: projectId,
        userId: req.user.id
      }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (project.status === 'running') {
      return res.status(400).json({ error: 'Project is already running' });
    }
    
    // Check credits
    const creditCost = CREDIT_COSTS[project.source] || 10;
    if (req.user.credits < creditCost) {
      return res.status(400).json({ error: 'Insufficient credits' });
    }
    
    // Deduct credits
    await deductCredits(
      req.user.id,
      creditCost,
      `Scraping ${project.source} - ${project.name}`,
      project.id
    );
    
    // Update project status
    await project.update({
      status: 'running',
      creditsUsed: creditCost
    });
    
    // Create scrape job
    const scrapeJob = await ScrapeJob.create({
      projectId: project.id,
      status: 'queued',
      progress: 0
    });
    
    // Start scraper (async - don't wait)
    startScraping(project.id, project.source, project.dataType, project.searchParams)
      .then((result) => {
        logger.info(`Scraper started for project ${project.id}`);
      })
      .catch((error) => {
        logger.error(`Failed to start scraper for project ${project.id}:`, error);
        project.update({ status: 'failed', errorMessage: error.message });
        scrapeJob.update({ status: 'failed', errorMessage: error.message });
      });
    
    res.json({
      message: 'Scraping job started',
      project,
      scrapeJob
    });
  } catch (error) {
    logger.error('Start scrape error:', error);
    res.status(500).json({ error: 'Failed to start scraping', details: error.message });
  }
};

/**
 * Get scraping status
 */
const getStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const scrapeJob = await ScrapeJob.findOne({
      where: { id },
      include: [{
        model: Project,
        as: 'project',
        where: { userId: req.user.id }
      }]
    });
    
    if (!scrapeJob) {
      return res.status(404).json({ error: 'Scrape job not found' });
    }
    
    // Try to get updated status from scraper service
    try {
      const scraperStatus = await getScrapingStatus(id);
      if (scraperStatus) {
        await scrapeJob.update({
          status: scraperStatus.status,
          progress: scraperStatus.progress || scrapeJob.progress
        });
      }
    } catch (error) {
      logger.warn('Could not get scraper status:', error.message);
    }
    
    res.json({ scrapeJob });
  } catch (error) {
    logger.error('Get status error:', error);
    res.status(500).json({ error: 'Failed to get status' });
  }
};

/**
 * Cancel scraping job
 */
const cancelScrape = async (req, res) => {
  try {
    const { id } = req.params;
    
    const scrapeJob = await ScrapeJob.findOne({
      where: { id },
      include: [{
        model: Project,
        as: 'project',
        where: { userId: req.user.id }
      }]
    });
    
    if (!scrapeJob) {
      return res.status(404).json({ error: 'Scrape job not found' });
    }
    
    if (scrapeJob.status === 'completed' || scrapeJob.status === 'cancelled') {
      return res.status(400).json({ error: 'Job already finished' });
    }
    
    // Cancel in scraper service
    try {
      await cancelScraping(id);
    } catch (error) {
      logger.warn('Could not cancel scraper:', error.message);
    }
    
    // Update status
    await scrapeJob.update({ status: 'cancelled' });
    await scrapeJob.project.update({ status: 'cancelled' });
    
    res.json({ message: 'Scraping job cancelled', scrapeJob });
  } catch (error) {
    logger.error('Cancel scrape error:', error);
    res.status(500).json({ error: 'Failed to cancel scraping' });
  }
};

module.exports = {
  startScrape,
  getStatus,
  cancelScrape
};

