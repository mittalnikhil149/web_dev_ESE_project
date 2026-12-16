const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Current user's submitted applications
router.get('/me', authenticateToken, applicationController.getMyApplications);

// Update application status (accepted / rejected by team leader)
router.patch('/:id/status', authenticateToken, applicationController.updateApplicationStatus);

module.exports = router;
