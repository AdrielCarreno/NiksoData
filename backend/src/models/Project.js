const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Project = sequelize.define('Project', {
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
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  source: {
    type: DataTypes.ENUM(
      'instagram',
      'tiktok',
      'facebook',
      'googlemaps',
      'youtube',
      'linkedin'
    ),
    allowNull: false
  },
  dataType: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Type of data to collect (users, posts, reviews, etc.)'
  },
  searchParams: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
    comment: 'Search parameters and filters'
  },
  status: {
    type: DataTypes.ENUM('pending', 'running', 'completed', 'failed', 'cancelled'),
    defaultValue: 'pending'
  },
  resultsCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  resultsUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'S3 URL or file path to results'
  },
  creditsUsed: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'projects',
  timestamps: true
});

module.exports = Project;

