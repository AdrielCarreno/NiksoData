const express = require('express');
const { body } = require('express-validator');
const {
  createStripePayment,
  createMercadoPagoPayment,
  handleStripeWebhook,
  handleMercadoPagoWebhook,
  getPackages
} = require('../controllers/payment.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// Public webhook routes (no auth)
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);
router.post('/webhook/mercadopago', express.json(), handleMercadoPagoWebhook);

// Protected routes
router.use(authenticate);

const createPaymentValidation = [
  body('package').isIn(['small', 'medium', 'large', 'enterprise']),
  body('provider').optional().isIn(['stripe', 'mercadopago'])
];

router.get('/packages', getPackages);
router.post('/create', createPaymentValidation, (req, res) => {
  const { provider } = req.body;
  if (provider === 'mercadopago') {
    return createMercadoPagoPayment(req, res);
  }
  return createStripePayment(req, res);
});

module.exports = router;

