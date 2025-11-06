const { User } = require('../models');
const { generateToken } = require('../utils/jwt');
const logger = require('../utils/logger');

/**
 * Register new user
 */
const register = async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      oauthProvider: 'email',
      credits: 100 // Welcome bonus
    });
    
    const token = generateToken(user.id);
    
    logger.info(`New user registered: ${user.email}`);
    
    res.status(201).json({
      message: 'User registered successfully',
      user: user.toJSON(),
      token
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed', details: error.message });
  }
};

/**
 * Login user
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check password
    if (!user.password) {
      return res.status(401).json({ error: 'Please use OAuth login' });
    }
    
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Update last login
    await user.update({ lastLogin: new Date() });
    
    const token = generateToken(user.id);
    
    logger.info(`User logged in: ${user.email}`);
    
    res.json({
      message: 'Login successful',
      user: user.toJSON(),
      token
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
};

/**
 * Google OAuth callback (simplified - should be implemented with passport-google-oauth20)
 */
const googleCallback = async (req, res) => {
  try {
    // This is a simplified version. In production, use passport-google-oauth20
    const { code } = req.query;
    
    // TODO: Exchange code for token with Google
    // TODO: Get user info from Google
    // For now, return error
    res.status(501).json({ error: 'Google OAuth not fully implemented yet' });
  } catch (error) {
    logger.error('Google OAuth error:', error);
    res.status(500).json({ error: 'OAuth authentication failed' });
  }
};

/**
 * Get current user
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    res.json({ user: user.toJSON() });
  } catch (error) {
    logger.error('Get me error:', error);
    res.status(500).json({ error: 'Failed to get user info' });
  }
};

module.exports = {
  register,
  login,
  googleCallback,
  getMe
};

