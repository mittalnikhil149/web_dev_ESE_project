const mongoose = require('mongoose');

const joinRequestSchema = new mongoose.Schema(
  {
    recruitment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recruitment',
      required: [true, 'Recruitment reference is required'],
      index: true
    },
    applicant_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Applicant reference is required'],
      index: true
    },
    introduction: {
      type: String,
      required: [true, 'Introduction pitch is required'],
      trim: true,
      minlength: [10, 'Introduction must be at least 10 characters']
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
      index: true
    },
    reviewed_at: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

// Prevent duplicate applications from the same student for the same recruitment opening
joinRequestSchema.index({ recruitment_id: 1, applicant_id: 1 }, { unique: true });

module.exports = mongoose.model('JoinRequest', joinRequestSchema);
