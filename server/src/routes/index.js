const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const teamRoutes = require('./team.routes');
const recruitmentRoutes = require('./recruitment.routes');
const applicationRoutes = require('./application.routes');
const messageRoutes = require('./message.routes');
const notificationRoutes = require('./notification.routes');

// Health Check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'HackMate API',
    database: 'MongoDB'
  });
});

// Mount Routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/teams', teamRoutes);
router.use('/recruitments', recruitmentRoutes);
router.use('/applications', applicationRoutes);
router.use('/messages', messageRoutes);
router.use('/notifications', notificationRoutes);

module.exports = router;
