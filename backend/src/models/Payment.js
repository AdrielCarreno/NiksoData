const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  provider: {
    type: DataTypes.ENUM('stripe', 'mercadopago'),
    allowNull: false
  },
  providerPaymentId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Payment ID from provider (Stripe payment_intent_id, MercadoPago preference_id)'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'USD',
    allowNull: false
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Credits purchased'
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
    defaultValue: 'pending'
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {},
    comment: 'Additional payment metadata'
  }
}, {
  tableName: 'payments',
  timestamps: true
});

module.exports = Payment;

