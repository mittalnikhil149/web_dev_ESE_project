const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient user reference is required'],
      index: true
    },
    type: {
      type: String,
      enum: ['join_request', 'application_accepted', 'application_rejected', 'new_message', 'team_update'],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters']
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    related_id: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    is_read: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

module.exports = mongoose.model('Notification', notificationSchema);
