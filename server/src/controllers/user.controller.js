const User = require('../models/User');
const Team = require('../models/Team');
const Recruitment = require('../models/Recruitment');

/**
 * Get current user profile details with skills and teams
 * GET /api/users/me
 */
async function getProfile(req, res, next) {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const skills = [...(user.skills || [])].sort((a, b) => a.localeCompare(b));

    // Teams led by user
    const ledDocs = await Team.find({ leader_id: userId }).lean();
    const teamIds = ledDocs.map((t) => t._id);

    // Count open recruitments per team
    const openCounts = await Recruitment.aggregate([
      { $match: { team_id: { $in: teamIds }, status: 'open' } },
      { $group: { _id: '$team_id', count: { $sum: 1 } } }
    ]);

    const openCountMap = new Map(openCounts.map((item) => [item._id.toString(), item.count]));

    const teamsLed = ledDocs.map((t) => ({
      id: t._id.toString(),
      team_name: t.team_name,
      leader_id: t.leader_id.toString(),
      hackathon_name: t.hackathon_name,
      project_title: t.project_title,
      project_description: t.project_description,
      max_members: t.max_members,
      created_at: t.created_at,
      current_member_count: Array.isArray(t.members) ? t.members.length : 0,
      open_recruitments_count: openCountMap.get(t._id.toString()) || 0
    }));

    return res.status(200).json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        college: user.college,
        bio: user.bio || '',
        github_url: user.github_url || '',
        created_at: user.created_at,
        skills,
        teamsLed
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update user profile details and skills
 * PATCH /api/users/me
 */
async function updateProfile(req, res, next) {
  try {
    const userId = req.user.id;
    const { name, college, bio, github_url, skills } = req.body;

    const updateData = {};

    if (name !== undefined && name.trim().length >= 2) {
      updateData.name = name.trim();
    }
    if (college !== undefined && college.trim().length >= 2) {
      updateData.college = college.trim();
    }
    if (bio !== undefined) {
      updateData.bio = bio.trim();
    }
    if (github_url !== undefined) {
      updateData.github_url = github_url.trim();
    }
    if (skills !== undefined) {
      let parsedSkills = [];
      if (Array.isArray(skills)) {
        parsedSkills = skills;
      } else if (typeof skills === 'string') {
        parsedSkills = skills.split(',');
      }
      updateData.skills = [...new Set(parsedSkills.map((s) => String(s).trim()).filter(Boolean))];
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, {
      returnDocument: 'after',
      runValidators: true
    }).lean();

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        college: updatedUser.college,
        bio: updatedUser.bio || '',
        github_url: updatedUser.github_url || '',
        created_at: updatedUser.created_at,
        skills: [...(updatedUser.skills || [])].sort((a, b) => a.localeCompare(b))
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile
};
