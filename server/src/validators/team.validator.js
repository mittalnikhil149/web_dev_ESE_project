const mongoose = require('mongoose');

/**
 * Validate Team Creation Payload
 */
function validateTeamCreation(req, res, next) {
  const { team_name, hackathon_name, project_title, project_description, max_members } = req.body;
  const errors = [];

  if (!team_name || typeof team_name !== 'string' || team_name.trim().length < 2) {
    errors.push('Team name is required (min 2 characters).');
  }

  if (!hackathon_name || typeof hackathon_name !== 'string' || hackathon_name.trim().length < 2) {
    errors.push('Hackathon name is required.');
  }

  if (!project_title || typeof project_title !== 'string' || project_title.trim().length < 3) {
    errors.push('Project title is required (min 3 characters).');
  }

  if (!project_description || typeof project_description !== 'string' || project_description.trim().length < 10) {
    errors.push('Project description is required (min 10 characters).');
  }

  if (max_members !== undefined && (isNaN(max_members) || parseInt(max_members, 10) < 2 || parseInt(max_members, 10) > 10)) {
    errors.push('Max team members must be a number between 2 and 10.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors
    });
  }

  next();
}

/**
 * Validate Recruitment Opening Creation Payload
 */
function validateRecruitment(req, res, next) {
  const { team_id, position_title, required_skills, openings, deadline, description } = req.body;
  const errors = [];

  if (!team_id || !mongoose.Types.ObjectId.isValid(team_id)) {
    errors.push('A valid team ID is required.');
  }

  if (!position_title || typeof position_title !== 'string' || position_title.trim().length < 2) {
    errors.push('Position title is required.');
  }

  if (!required_skills || typeof required_skills !== 'string' || required_skills.trim().length < 2) {
    errors.push('Required skills are required (e.g. React, Node.js).');
  }

  if (openings === undefined || isNaN(openings) || parseInt(openings, 10) < 1) {
    errors.push('Number of openings must be at least 1.');
  }

  if (!deadline || isNaN(Date.parse(deadline))) {
    errors.push('A valid deadline date is required.');
  }

  if (!description || typeof description !== 'string' || description.trim().length < 10) {
    errors.push('Description is required (min 10 characters).');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors
    });
  }

  next();
}

/**
 * Validate Join Application
 */
function validateJoinRequest(req, res, next) {
  const { introduction } = req.body;
  const errors = [];

  if (!introduction || typeof introduction !== 'string' || introduction.trim().length < 10) {
    errors.push('Please provide a short introduction explaining why you are a great fit for this role (min 10 characters).');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors
    });
  }

  next();
}

module.exports = {
  validateTeamCreation,
  validateRecruitment,
  validateJoinRequest
};
