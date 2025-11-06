const Stripe = require('stripe');
const { MercadoPagoConfig, Preference } = require('mercadopago');
const { Payment } = require('../models');
const { addCredits } = require('../services/credit.service');
const logger = require('../utils/logger');

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// MercadoPago client
const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN
});
const preference = new Preference(client);

// Credit packages (configurable)
const CREDIT_PACKAGES = {
  small: { credits: 100, price: 9.99 },
  medium: { credits: 500, price: 39.99 },
  large: { credits: 1500, price: 99.99 },
  enterprise: { credits: 5000, price: 299.99 }
};

/**
 * Create payment intent (Stripe)
 */
const createStripePayment = async (req, res) => {
  try {
    const { package: packageName, provider = 'stripe' } = req.body;
    
    if (provider !== 'stripe') {
      return res.status(400).json({ error: 'Invalid provider' });
    }
    
    const creditPackage = CREDIT_PACKAGES[packageName];
    if (!creditPackage) {
      return res.status(400).json({ error: 'Invalid package' });
    }
    
    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(creditPackage.price * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        userId: req.user.id,
        credits: creditPackage.credits.toString(),
        package: packageName
      }
    });
    
    // Create payment record
    const payment = await Payment.create({
      userId: req.user.id,
      provider: 'stripe',
      providerPaymentId: paymentIntent.id,
      amount: creditPackage.price,
      currency: 'usd',
      credits: creditPackage.credits,
      status: 'pending'
    });
    
    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentId: payment.id
    });
  } catch (error) {
    logger.error('Create Stripe payment error:', error);
    res.status(500).json({ error: 'Failed to create payment', details: error.message });
  }
};

/**
 * Create MercadoPago preference
 */
const createMercadoPagoPayment = async (req, res) => {
  try {
    const { package: packageName, provider = 'mercadopago' } = req.body;
    
    if (provider !== 'mercadopago') {
      return res.status(400).json({ error: 'Invalid provider' });
    }
    
    const creditPackage = CREDIT_PACKAGES[packageName];
    if (!creditPackage) {
      return res.status(400).json({ error: 'Invalid package' });
    }
    
    // Create MercadoPago preference
    const preferenceData = {
      items: [
        {
          title: `${creditPackage.credits} DataNikso Credits`,
          quantity: 1,
          unit_price: creditPackage.price,
          currency_id: 'USD'
        }
      ],
      back_urls: {
        success: `${process.env.FRONTEND_URL}/payments/success`,
        failure: `${process.env.FRONTEND_URL}/payments/failure`,
        pending: `${process.env.FRONTEND_URL}/payments/pending`
      },
      metadata: {
        userId: req.user.id,
        credits: creditPackage.credits.toString(),
        package: packageName
      },
      auto_return: 'approved'
    };
    
    const mpPreference = await preference.create({ body: preferenceData });
    
    // Create payment record
    const payment = await Payment.create({
      userId: req.user.id,
      provider: 'mercadopago',
      providerPaymentId: mpPreference.id,
      amount: creditPackage.price,
      currency: 'USD',
      credits: creditPackage.credits,
      status: 'pending',
      metadata: { preferenceId: mpPreference.id }
    });
    
    res.json({
      preferenceId: mpPreference.id,
      initPoint: mpPreference.init_point,
      paymentId: payment.id
    });
  } catch (error) {
    logger.error('Create MercadoPago payment error:', error);
    res.status(500).json({ error: 'Failed to create payment', details: error.message });
  }
};

/**
 * Handle Stripe webhook
 */
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error('Stripe webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  try {
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      
      const payment = await Payment.findOne({
        where: { providerPaymentId: paymentIntent.id }
      });
      
      if (payment && payment.status === 'pending') {
        // Add credits
        await addCredits(
          payment.userId,
          payment.credits,
          'purchase',
          `Stripe payment: ${paymentIntent.id}`,
          payment.id
        );
        
        // Update payment status
        await payment.update({ status: 'completed' });
        
        logger.info(`Stripe payment completed: ${paymentIntent.id}`);
      }
    }
    
    res.json({ received: true });
  } catch (error) {
    logger.error('Stripe webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

/**
 * Handle MercadoPago webhook
 */
const handleMercadoPagoWebhook = async (req, res) => {
  try {
    const { type, data } = req.body;
    
    if (type === 'payment') {
      const { id: paymentId } = data;
      
      // Fetch payment details from MercadoPago
      // In production, use MercadoPago SDK to verify payment
      // For now, this is a simplified version
      
      const payment = await Payment.findOne({
        where: {
          provider: 'mercadopago',
          providerPaymentId: paymentId
        }
      });
      
      if (payment && payment.status === 'pending') {
        // Verify payment status with MercadoPago API
        // For MVP, we'll mark as completed (in production, verify first)
        await addCredits(
          payment.userId,
          payment.credits,
          'purchase',
          `MercadoPago payment: ${paymentId}`,
          payment.id
        );
        
        await payment.update({ status: 'completed' });
        
        logger.info(`MercadoPago payment completed: ${paymentId}`);
      }
    }
    
    res.status(200).send('OK');
  } catch (error) {
    logger.error('MercadoPago webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

/**
 * Get available credit packages
 */
const getPackages = async (req, res) => {
  res.json({ packages: CREDIT_PACKAGES });
};

module.exports = {
  createStripePayment,
  createMercadoPagoPayment,
  handleStripeWebhook,
  handleMercadoPagoWebhook,
  getPackages
};

