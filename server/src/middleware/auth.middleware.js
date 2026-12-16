const mongoose = require('mongoose');
const { verifyToken } = require('../config/jwt');
const User = require('../models/User');

/**
 * Format a Mongoose user document into a safe plain user object with string id
 */
function formatAuthUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    college: user.college,
    bio: user.bio || '',
    github_url: user.github_url || '',
    skills: Array.isArray(user.skills) ? user.skills : [],
    created_at: user.created_at
  };
}

/**
 * Authentication Middleware: Protects endpoints requiring a logged-in user
 */
async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authorization token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session token. Please log in again.'
      });
    }

    if (!decoded?.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid session token. Please log in again.'
      });
    }

    // Verify user exists in MongoDB
    const user = await User.findById(decoded.id).lean();
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.'
      });
    }

    req.user = formatAuthUser(user);
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
}

/**
 * Optional Auth Middleware: Populates req.user if valid token provided, but doesn't block guests
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = verifyToken(token);
        if (decoded?.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
          const user = await User.findById(decoded.id).lean();
          if (user) {
            req.user = formatAuthUser(user);
          }
        }
      } catch (err) {
        // Token invalid, continue as guest
      }
    }
    next();
  } catch (error) {
    next();
  }
}

module.exports = {
  authenticateToken,
  optionalAuth
};
