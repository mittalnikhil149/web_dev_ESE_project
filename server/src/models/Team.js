const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    member_role: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Member role cannot exceed 100 characters']
    },
    joined_at: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const teamSchema = new mongoose.Schema(
  {
    team_name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      minlength: [2, 'Team name must be at least 2 characters'],
      maxlength: [100, 'Team name cannot exceed 100 characters']
    },
    leader_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Team leader is required'],
      index: true
    },
    hackathon_name: {
      type: String,
      required: [true, 'Hackathon name is required'],
      trim: true,
      minlength: [2, 'Hackathon name must be at least 2 characters'],
      maxlength: [150, 'Hackathon name cannot exceed 150 characters'],
      index: true
    },
    project_title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [3, 'Project title must be at least 3 characters'],
      maxlength: [150, 'Project title cannot exceed 150 characters']
    },
    project_description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      minlength: [10, 'Project description must be at least 10 characters']
    },
    max_members: {
      type: Number,
      required: true,
      min: [2, 'Team size must be at least 2'],
      max: [10, 'Team size cannot exceed 10'],
      default: 4
    },
    members: {
      type: [teamMemberSchema],
      default: []
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

teamSchema.index({ 'members.user_id': 1 });

module.exports = mongoose.model('Team', teamSchema);
