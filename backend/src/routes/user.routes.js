const express = require('express');
const { getCredits, getCreditHistory } = require('../controllers/user.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/credits', getCredits);
router.get('/credits/history', getCreditHistory);

module.exports = router;

