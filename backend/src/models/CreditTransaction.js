const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CreditTransaction = sequelize.define('CreditTransaction', {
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
  type: {
    type: DataTypes.ENUM('purchase', 'usage', 'refund', 'bonus'),
    allowNull: false
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Positive for purchase/bonus, negative for usage'
  },
  balance: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'Credit balance after this transaction'
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true
  },
  paymentId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Reference to payment transaction'
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'projects',
      key: 'id'
    }
  }
}, {
  tableName: 'credit_transactions',
  timestamps: true
});

module.exports = CreditTransaction;

