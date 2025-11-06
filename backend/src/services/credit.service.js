const { User, CreditTransaction } = require('../models');
const { sequelize } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Add credits to user account
 */
const addCredits = async (userId, amount, type = 'purchase', description = null, paymentId = null) => {
  const transaction = await sequelize.transaction();
  
  try {
    const user = await User.findByPk(userId, { transaction });
    if (!user) {
      throw new Error('User not found');
    }
    
    const newBalance = user.credits + amount;
    
    // Update user credits
    await user.update({ credits: newBalance }, { transaction });
    
    // Create transaction record
    await CreditTransaction.create({
      userId,
      type,
      amount,
      balance: newBalance,
      description,
      paymentId
    }, { transaction });
    
    await transaction.commit();
    logger.info(`Added ${amount} credits to user ${userId}. New balance: ${newBalance}`);
    
    return { credits: newBalance, transaction };
  } catch (error) {
    await transaction.rollback();
    logger.error('Error adding credits:', error);
    throw error;
  }
};

/**
 * Deduct credits from user account
 */
const deductCredits = async (userId, amount, description = null, projectId = null) => {
  const transaction = await sequelize.transaction();
  
  try {
    const user = await User.findByPk(userId, { transaction });
    if (!user) {
      throw new Error('User not found');
    }
    
    if (user.credits < amount) {
      throw new Error('Insufficient credits');
    }
    
    const newBalance = user.credits - amount;
    
    // Update user credits
    await user.update({ credits: newBalance }, { transaction });
    
    // Create transaction record
    await CreditTransaction.create({
      userId,
      type: 'usage',
      amount: -amount,
      balance: newBalance,
      description,
      projectId
    }, { transaction });
    
    await transaction.commit();
    logger.info(`Deducted ${amount} credits from user ${userId}. New balance: ${newBalance}`);
    
    return { credits: newBalance };
  } catch (error) {
    await transaction.rollback();
    logger.error('Error deducting credits:', error);
    throw error;
  }
};

/**
 * Get user credit balance
 */
const getCredits = async (userId) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }
  return user.credits;
};

/**
 * Get credit transaction history
 */
const getTransactionHistory = async (userId, limit = 50) => {
  return await CreditTransaction.findAll({
    where: { userId },
    order: [['createdAt', 'DESC']],
    limit
  });
};

module.exports = {
  addCredits,
  deductCredits,
  getCredits,
  getTransactionHistory
};

