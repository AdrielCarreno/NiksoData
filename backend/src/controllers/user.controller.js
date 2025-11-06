const creditService = require('../services/credit.service');
const logger = require('../utils/logger');

/**
 * Get user credits
 */
const getCredits = async (req, res) => {
  try {
    const credits = await creditService.getCredits(req.user.id);
    res.json({ credits });
  } catch (error) {
    logger.error('Get credits error:', error);
    res.status(500).json({ error: 'Failed to get credits' });
  }
};

/**
 * Get credit transaction history
 */
const getCreditHistory = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const transactions = await creditService.getTransactionHistory(req.user.id, limit);
    res.json({ transactions });
  } catch (error) {
    logger.error('Get credit history error:', error);
    res.status(500).json({ error: 'Failed to get credit history' });
  }
};

module.exports = {
  getCredits,
  getCreditHistory
};

