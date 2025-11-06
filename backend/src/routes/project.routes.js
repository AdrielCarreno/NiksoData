const express = require('express');
const { body } = require('express-validator');
const {
  getProjects,
  getProject,
  createProject,
  deleteProject
} = require('../controllers/project.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

const createProjectValidation = [
  body('name').trim().notEmpty().isLength({ min: 1, max: 100 }),
  body('source').isIn(['instagram', 'tiktok', 'facebook', 'googlemaps', 'youtube', 'linkedin']),
  body('dataType').trim().notEmpty(),
  body('searchParams').optional().isObject()
];

router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', createProjectValidation, createProject);
router.delete('/:id', deleteProject);

module.exports = router;

