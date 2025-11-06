const { Project, ScrapeJob } = require('../models');
const logger = require('../utils/logger');

/**
 * Get all projects for user
 */
const getProjects = async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      include: [{
        model: ScrapeJob,
        as: 'scrapeJobs',
        limit: 1,
        order: [['createdAt', 'DESC']]
      }]
    });
    
    res.json({ projects });
  } catch (error) {
    logger.error('Get projects error:', error);
    res.status(500).json({ error: 'Failed to get projects' });
  }
};

/**
 * Get single project
 */
const getProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: [{
        model: ScrapeJob,
        as: 'scrapeJobs',
        order: [['createdAt', 'DESC']]
      }]
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    res.json({ project });
  } catch (error) {
    logger.error('Get project error:', error);
    res.status(500).json({ error: 'Failed to get project' });
  }
};

/**
 * Create new project
 */
const createProject = async (req, res) => {
  try {
    const { name, source, dataType, searchParams } = req.body;
    
    const project = await Project.create({
      userId: req.user.id,
      name,
      source,
      dataType,
      searchParams: searchParams || {},
      status: 'pending'
    });
    
    logger.info(`Project created: ${project.id} by user ${req.user.id}`);
    
    res.status(201).json({ project });
  } catch (error) {
    logger.error('Create project error:', error);
    res.status(500).json({ error: 'Failed to create project', details: error.message });
  }
};

/**
 * Delete project
 */
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Don't allow deletion of running projects
    if (project.status === 'running') {
      return res.status(400).json({ error: 'Cannot delete running project' });
    }
    
    await project.destroy();
    
    logger.info(`Project deleted: ${project.id} by user ${req.user.id}`);
    
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    logger.error('Delete project error:', error);
    res.status(500).json({ error: 'Failed to delete project' });
  }
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  deleteProject
};

