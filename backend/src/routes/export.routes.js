const express = require('express');
const { exportCSV, exportJSON } = require('../controllers/export.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/:projectId/csv', exportCSV);
router.get('/:projectId/json', exportJSON);

module.exports = router;

