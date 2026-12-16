const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.get('/', authenticateToken, notificationController.getMyNotifications);
router.patch('/read-all', authenticateToken, notificationController.markAllNotificationsAsRead);
router.patch('/:id/read', authenticateToken, notificationController.markNotificationAsRead);

module.exports = router;
