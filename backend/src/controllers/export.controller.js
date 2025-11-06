const { Project } = require('../models');
const AWS = require('aws-sdk');
const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

/**
 * Export project results as CSV
 */
const exportCSV = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findOne({
      where: {
        id: projectId,
        userId: req.user.id
      }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (!project.resultsUrl) {
      return res.status(400).json({ error: 'No results available for export' });
    }
    
    // Fetch results from S3 or local storage
    let results;
    if (project.resultsUrl.startsWith('s3://') || project.resultsUrl.startsWith('https://')) {
      // Fetch from S3
      const s3Key = project.resultsUrl.split('/').slice(-1)[0];
      const s3Object = await s3.getObject({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: s3Key
      }).promise();
      
      results = JSON.parse(s3Object.Body.toString());
    } else {
      // Local file
      const filePath = path.join(__dirname, '../../', project.resultsUrl);
      if (fs.existsSync(filePath)) {
        results = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } else {
        return res.status(404).json({ error: 'Results file not found' });
      }
    }
    
    // Convert to CSV
    if (!Array.isArray(results) || results.length === 0) {
      return res.status(400).json({ error: 'No data to export' });
    }
    
    const headers = Object.keys(results[0]);
    const csvRows = [
      headers.join(','),
      ...results.map(row => 
        headers.map(header => {
          const value = row[header];
          // Escape commas and quotes in CSV
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value || '';
        }).join(',')
      )
    ];
    
    const csv = csvRows.join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="datanikso-${projectId}.csv"`);
    res.send(csv);
  } catch (error) {
    logger.error('Export CSV error:', error);
    res.status(500).json({ error: 'Failed to export CSV', details: error.message });
  }
};

/**
 * Export project results as JSON
 */
const exportJSON = async (req, res) => {
  try {
    const { projectId } = req.params;
    
    const project = await Project.findOne({
      where: {
        id: projectId,
        userId: req.user.id
      }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    if (!project.resultsUrl) {
      return res.status(400).json({ error: 'No results available for export' });
    }
    
    // Fetch results
    let results;
    if (project.resultsUrl.startsWith('s3://') || project.resultsUrl.startsWith('https://')) {
      const s3Key = project.resultsUrl.split('/').slice(-1)[0];
      const s3Object = await s3.getObject({
        Bucket: process.env.AWS_S3_BUCKET,
        Key: s3Key
      }).promise();
      
      results = JSON.parse(s3Object.Body.toString());
    } else {
      const filePath = path.join(__dirname, '../../', project.resultsUrl);
      if (fs.existsSync(filePath)) {
        results = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } else {
        return res.status(404).json({ error: 'Results file not found' });
      }
    }
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="datanikso-${projectId}.json"`);
    res.json(results);
  } catch (error) {
    logger.error('Export JSON error:', error);
    res.status(500).json({ error: 'Failed to export JSON', details: error.message });
  }
};

module.exports = {
  exportCSV,
  exportJSON
};

