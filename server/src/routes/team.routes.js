const express = require('express');
const router = express.Router();
const teamController = require('../controllers/team.controller');
const messageController = require('../controllers/message.controller');
const { authenticateToken, optionalAuth } = require('../middleware/auth.middleware');
const { validateTeamCreation } = require('../validators/team.validator');

// Team CRUD
router.post('/', authenticateToken, validateTeamCreation, teamController.createTeam);
router.get('/', optionalAuth, teamController.getAllTeams);
router.get('/:id', optionalAuth, teamController.getTeamById);
router.patch('/:id', authenticateToken, teamController.updateTeam);
router.get('/:id/members', teamController.getTeamMembers);

// In-app contact leader
router.post('/:id/contact', authenticateToken, messageController.sendContactMessage);
router.get('/:id/messages', authenticateToken, messageController.getTeamMessages);

module.exports = router;
