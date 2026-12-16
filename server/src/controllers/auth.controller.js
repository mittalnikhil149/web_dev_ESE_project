const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Team = require('../models/Team');
const { generateToken } = require('../config/jwt');

/**
 * Parse skills from array or comma-separated string
 */
function parseSkillsInput(skills) {
  let raw = [];
  if (Array.isArray(skills)) {
    raw = skills;
  } else if (typeof skills === 'string' && skills.trim().length > 0) {
    raw = skills.split(',');
  }
  const cleaned = raw.map((s) => String(s).trim()).filter(Boolean);
  return [...new Set(cleaned)];
}

/**
 * Register a new student account
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { name, email, password, college, bio = '', github_url = '', skills = [] } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Check if email already registered
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    // Hash password with bcryptjs
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const parsedSkills = parseSkillsInput(skills);

    // Create user document in MongoDB
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      college: college.trim(),
      bio: bio.trim(),
      github_url: github_url.trim(),
      skills: parsedSkills
    });

    const userId = newUser._id.toString();

    // Generate JWT
    const token = generateToken({ id: userId, email: normalizedEmail, name: newUser.name });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully! Welcome to HackMate.',
      token,
      user: {
        id: userId,
        name: newUser.name,
        email: newUser.email,
        college: newUser.college,
        bio: newUser.bio,
        github_url: newUser.github_url,
        skills: newUser.skills
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Login user
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Fetch user with hashed password
    const user = await User.findOne({ email: normalizedEmail }).select('+password_hash').lean();
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const userId = user._id.toString();
    const sortedSkills = [...(user.skills || [])].sort((a, b) => a.localeCompare(b));

    // Generate JWT token
    const token = generateToken({ id: userId, email: user.email, name: user.name });

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: userId,
        name: user.name,
        email: user.email,
        college: user.college,
        bio: user.bio || '',
        github_url: user.github_url || '',
        skills: sortedSkills,
        created_at: user.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get current authenticated user profile
 * GET /api/auth/me
 */
async function getMe(req, res, next) {
  try {
    const userId = req.user.id;
    const sortedSkills = [...(req.user.skills || [])].sort((a, b) => a.localeCompare(b));

    // Fetch teams led by user
    const ledDocs = await Team.find({ leader_id: userId })
      .select('team_name hackathon_name project_title max_members created_at')
      .lean();

    const teamsLed = ledDocs.map((t) => ({
      id: t._id.toString(),
      team_name: t.team_name,
      hackathon_name: t.hackathon_name,
      project_title: t.project_title,
      max_members: t.max_members,
      created_at: t.created_at
    }));

    // Fetch teams where user is a member (excluding teams they lead)
    const memberDocs = await Team.find({
      'members.user_id': userId,
      leader_id: { $ne: userId }
    })
      .populate('leader_id', 'name')
      .lean();

    const teamsMember = memberDocs.map((t) => {
      const membership = t.members.find((m) => m.user_id.toString() === userId);
      return {
        id: t._id.toString(),
        team_name: t.team_name,
        hackathon_name: t.hackathon_name,
        project_title: t.project_title,
        member_role: membership ? membership.member_role : '',
        joined_at: membership ? membership.joined_at : t.created_at,
        leader_name: t.leader_id ? t.leader_id.name : ''
      };
    });

    return res.status(200).json({
      success: true,
      user: {
        ...req.user,
        skills: sortedSkills,
        teamsLed,
        teamsMember,
        isLeader: teamsLed.length > 0
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getMe
};
