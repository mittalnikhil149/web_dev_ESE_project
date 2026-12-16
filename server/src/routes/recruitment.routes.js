const express = require('express');
const router = express.Router();
const recruitmentController = require('../controllers/recruitment.controller');
const applicationController = require('../controllers/application.controller');
const { authenticateToken, optionalAuth } = require('../middleware/auth.middleware');
const { validateRecruitment, validateJoinRequest } = require('../validators/team.validator');

// Recruitments
router.post('/', authenticateToken, validateRecruitment, recruitmentController.createRecruitment);
router.get('/', optionalAuth, recruitmentController.getAllRecruitments);
router.get('/:id', optionalAuth, recruitmentController.getRecruitmentById);
router.patch('/:id', authenticateToken, recruitmentController.updateRecruitment);
router.patch('/:id/status', authenticateToken, recruitmentController.updateRecruitmentStatus);

// Recruitment Applications
router.post('/:id/apply', authenticateToken, validateJoinRequest, applicationController.applyForRecruitment);
router.get('/:id/applications', authenticateToken, applicationController.getRecruitmentApplications);

module.exports = router;
