const express = require('express');
const { body } = require('express-validator');
const {
  startScrape,
  getStatus,
  cancelScrape
} = require('../controllers/scrape.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

const startScrapeValidation = [
  body('projectId').isUUID()
];

router.post('/start', startScrapeValidation, startScrape);
router.get('/status/:id', getStatus);
router.post('/cancel/:id', cancelScrape);

module.exports = router;

