const mongoose = require('mongoose');
const Notification = require('../models/Notification');

/**
 * Get all notifications for current user
 * GET /api/notifications
 */
async function getMyNotifications(req, res, next) {
  try {
    const userId = req.user.id;

    const docs = await Notification.find({ user_id: userId })
      .sort({ created_at: -1 })
      .limit(50)
      .lean();

    const notifications = docs.map((n) => ({
      id: n._id.toString(),
      user_id: n.user_id.toString(),
      type: n.type,
      title: n.title,
      message: n.message,
      related_id: n.related_id ? n.related_id.toString() : null,
      is_read: n.is_read,
      created_at: n.created_at
    }));

    const unreadCount = notifications.filter((n) => !n.is_read).length;

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Mark a single notification as read
 * PATCH /api/notifications/:id/read
 */
async function markNotificationAsRead(req, res, next) {
  try {
    const notificationId = req.params.id;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({ success: false, message: 'Invalid notification ID.' });
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: notificationId, user_id: userId },
      { is_read: true },
      { returnDocument: 'after' }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      notification: {
        id: updated._id.toString(),
        is_read: updated.is_read
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Mark all notifications for current user as read
 * PATCH /api/notifications/read-all
 */
async function markAllNotificationsAsRead(req, res, next) {
  try {
    const userId = req.user.id;

    await Notification.updateMany({ user_id: userId, is_read: false }, { is_read: true });

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
