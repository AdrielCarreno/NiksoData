const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ScrapeJob = sequelize.define('ScrapeJob', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  projectId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'projects',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM('queued', 'running', 'completed', 'failed', 'cancelled'),
    defaultValue: 'queued'
  },
  progress: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 100
    }
  },
  startedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  scraperPid: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Process ID of the scraper'
  }
}, {
  tableName: 'scrape_jobs',
  timestamps: true
});

module.exports = ScrapeJob;

