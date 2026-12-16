const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// Received contact messages across all teams led by current user
router.get('/received', authenticateToken, messageController.getMyReceivedMessages);

module.exports = router;
