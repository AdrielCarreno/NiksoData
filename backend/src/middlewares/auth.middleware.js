const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

/**
 * Middleware to authenticate JWT tokens
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.userId);
      
      if (!user || !user.isActive) {
        return res.status(401).json({ error: 'Invalid or inactive user' });
      }
      
      req.user = user;
      next();
    } catch (error) {
      logger.error('Token verification failed:', error);
      return res.status(401).json({ error: 'Invalid token' });
    }
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

/**
 * Middleware to check if user is admin
 */
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Admin access required' });
  }
};

/**
 * Middleware to check if user owns the resource or is admin
 */
const isOwnerOrAdmin = (req, res, next) => {
  if (req.user.role === 'admin') {
    return next();
  }
  
  // Check if userId matches (should be set by route handler)
  if (req.user.id === req.params.userId || req.user.id === req.body.userId) {
    return next();
  }
  
  res.status(403).json({ error: 'Access denied' });
};

module.exports = {
  authenticate,
  isAdmin,
  isOwnerOrAdmin
};

