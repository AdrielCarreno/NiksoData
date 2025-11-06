const User = require('./User');
const Project = require('./Project');
const ScrapeJob = require('./ScrapeJob');
const CreditTransaction = require('./CreditTransaction');
const Payment = require('./Payment');

// Define associations
User.hasMany(Project, { foreignKey: 'userId', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Project.hasMany(ScrapeJob, { foreignKey: 'projectId', as: 'scrapeJobs' });
ScrapeJob.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

User.hasMany(CreditTransaction, { foreignKey: 'userId', as: 'creditTransactions' });
CreditTransaction.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Project.hasOne(CreditTransaction, { foreignKey: 'projectId', as: 'creditTransaction' });
CreditTransaction.belongsTo(Project, { foreignKey: 'projectId', as: 'project' });

module.exports = {
  User,
  Project,
  ScrapeJob,
  CreditTransaction,
  Payment
};

