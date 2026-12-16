const mongoose = require('mongoose');

const recruitmentSchema = new mongoose.Schema(
  {
    team_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: [true, 'Team reference is required'],
      index: true
    },
    position_title: {
      type: String,
      required: [true, 'Position title is required'],
      trim: true,
      minlength: [2, 'Position title must be at least 2 characters'],
      maxlength: [100, 'Position title cannot exceed 100 characters'],
      index: true
    },
    required_skills: {
      type: String,
      required: [true, 'Required skills are required'],
      trim: true,
      maxlength: [255, 'Required skills cannot exceed 255 characters']
    },
    openings: {
      type: Number,
      required: true,
      min: [0, 'Openings cannot be negative'],
      default: 1
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required']
    },
    description: {
      type: String,
      required: [true, 'Role description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters']
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
      index: true
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

module.exports = mongoose.model('Recruitment', recruitmentSchema);
