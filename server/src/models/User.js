const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [150, 'Email cannot exceed 150 characters']
    },
    password_hash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false
    },
    college: {
      type: String,
      required: [true, 'College or university name is required'],
      trim: true,
      minlength: [2, 'College name must be at least 2 characters'],
      maxlength: [150, 'College name cannot exceed 150 characters']
    },
    bio: {
      type: String,
      default: '',
      trim: true
    },
    github_url: {
      type: String,
      default: '',
      trim: true,
      maxlength: [255, 'GitHub URL cannot exceed 255 characters']
    },
    skills: [
      {
        type: String,
        trim: true,
        maxlength: [50, 'Skill name cannot exceed 50 characters']
      }
    ]
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

userSchema.index({ skills: 1 });

module.exports = mongoose.model('User', userSchema);
