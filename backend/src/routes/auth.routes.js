const express = require('express');
const { body } = require('express-validator');
const { register, login, googleCallback, getMe } = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// Validation middleware
const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty()
];

const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

// Routes
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/google', (req, res) => {
  // Redirect to Google OAuth
  res.redirect('/auth/google/callback');
});
router.get('/google/callback', googleCallback);
router.get('/me', authenticate, getMe);

module.exports = router;

