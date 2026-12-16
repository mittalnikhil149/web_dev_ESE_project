const mongoose = require('mongoose');
const Team = require('../models/Team');
const Recruitment = require('../models/Recruitment');
const JoinRequest = require('../models/JoinRequest');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Create a new recruitment opening
 * POST /api/recruitments
 */
async function createRecruitment(req, res, next) {
  try {
    const userId = req.user.id;
    const {
      team_id,
      position_title,
      required_skills,
      openings = 1,
      deadline,
      description
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(team_id)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID.' });
    }

    // Verify team exists and current user is leader
    const team = await Team.findById(team_id).lean();
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can post recruitment openings.'
      });
    }

    // Check team capacity
    const currentMemberCount = Array.isArray(team.members) ? team.members.length : 0;
    const requestedOpenings = parseInt(openings, 10);

    if (currentMemberCount + requestedOpenings > team.max_members) {
      return res.status(400).json({
        success: false,
        message: `Cannot add ${requestedOpenings} openings. Team already has ${currentMemberCount}/${team.max_members} members.`
      });
    }

    const created = await Recruitment.create({
      team_id: team._id,
      position_title: position_title.trim(),
      required_skills: required_skills.trim(),
      openings: requestedOpenings,
      deadline: new Date(deadline),
      description: description.trim(),
      status: 'open'
    });

    return res.status(201).json({
      success: true,
      message: 'Recruitment post published successfully!',
      recruitment: {
        id: created._id.toString(),
        team_id: created.team_id.toString(),
        position_title: created.position_title,
        required_skills: created.required_skills,
        openings: created.openings,
        deadline: created.deadline,
        description: created.description,
        status: created.status,
        created_at: created.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all recruitment openings with search and filters
 * GET /api/recruitments
 */
async function getAllRecruitments(req, res, next) {
  try {
    const { search, role, skill, status = 'all' } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (role && role.trim()) {
      filter.position_title = new RegExp(escapeRegex(role.trim()), 'i');
    }

    if (skill && skill.trim()) {
      filter.required_skills = new RegExp(escapeRegex(skill.trim()), 'i');
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      const matchingTeamIds = await Team.find({
        $or: [
          { team_name: regex },
          { project_title: regex },
          { hackathon_name: regex }
        ]
      }).distinct('_id');

      filter.$or = [
        { position_title: regex },
        { required_skills: regex },
        { team_id: { $in: matchingTeamIds } }
      ];
    }

    const recDocs = await Recruitment.find(filter)
      .populate({
        path: 'team_id',
        select: 'team_name hackathon_name project_title max_members leader_id members',
        populate: {
          path: 'leader_id',
          select: 'name college'
        }
      })
      .sort({ status: -1, created_at: -1 })
      .lean();

    // Note: in SQL 'closed' vs 'open': 'open' > 'closed' alphabetically is descending, while ASC puts 'closed' before 'open'.
    // Wait: SQL had ORDER BY r.status ASC ('closed' < 'open' -> wait: in MySQL ENUM('open','closed'), index 1 is 'open', index 2 is 'closed', so ASC puts 'open' first!).
    // In MongoDB strings, 'open' > 'closed' alphabetically, so sort({ status: -1, created_at: -1 }) puts 'open' first!

    const recIds = recDocs.map((r) => r._id);
    const appCounts = await JoinRequest.aggregate([
      { $match: { recruitment_id: { $in: recIds } } },
      { $group: { _id: '$recruitment_id', count: { $sum: 1 } } }
    ]);
    const appCountMap = new Map(appCounts.map((c) => [c._id.toString(), c.count]));

    const recruitments = recDocs
      .filter((r) => r.team_id)
      .map((r) => {
        const team = r.team_id;
        const leader = team.leader_id || {};
        return {
          id: r._id.toString(),
          team_id: team._id.toString(),
          position_title: r.position_title,
          required_skills: r.required_skills,
          openings: r.openings,
          deadline: r.deadline,
          description: r.description,
          status: r.status,
          created_at: r.created_at,
          team_name: team.team_name,
          hackathon_name: team.hackathon_name,
          project_title: team.project_title,
          max_members: team.max_members,
          leader_id: leader._id ? leader._id.toString() : '',
          leader_name: leader.name || '',
          leader_college: leader.college || '',
          current_member_count: Array.isArray(team.members) ? team.members.length : 0,
          total_applications_count: appCountMap.get(r._id.toString()) || 0
        };
      });

    return res.status(200).json({
      success: true,
      count: recruitments.length,
      recruitments
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get single recruitment opening by ID
 * GET /api/recruitments/:id
 */
async function getRecruitmentById(req, res, next) {
  try {
    const recruitmentId = req.params.id;
    const currentUserId = req.user ? req.user.id : null;

    if (!mongoose.Types.ObjectId.isValid(recruitmentId)) {
      return res.status(400).json({ success: false, message: 'Invalid recruitment ID.' });
    }

    const rec = await Recruitment.findById(recruitmentId)
      .populate({
        path: 'team_id',
        select: 'team_name hackathon_name project_title project_description max_members leader_id members',
        populate: {
          path: 'leader_id',
          select: 'name email college github_url'
        }
      })
      .lean();

    if (!rec || !rec.team_id) {
      return res.status(404).json({ success: false, message: 'Recruitment opening not found.' });
    }

    const team = rec.team_id;
    const leader = team.leader_id || {};
    const leaderIdStr = leader._id ? leader._id.toString() : '';

    let userApplication = null;
    let isLeader = false;
    let isMember = false;

    if (currentUserId) {
      isLeader = leaderIdStr === currentUserId;
      isMember = Array.isArray(team.members) && team.members.some((m) => m.user_id.toString() === currentUserId);

      const appDoc = await JoinRequest.findOne({
        recruitment_id: recruitmentId,
        applicant_id: currentUserId
      })
        .select('status introduction created_at reviewed_at')
        .lean();

      if (appDoc) {
        userApplication = {
          id: appDoc._id.toString(),
          status: appDoc.status,
          introduction: appDoc.introduction,
          created_at: appDoc.created_at,
          reviewed_at: appDoc.reviewed_at
        };
      }
    }

    return res.status(200).json({
      success: true,
      recruitment: {
        id: rec._id.toString(),
        team_id: team._id.toString(),
        position_title: rec.position_title,
        required_skills: rec.required_skills,
        openings: rec.openings,
        deadline: rec.deadline,
        description: rec.description,
        status: rec.status,
        created_at: rec.created_at,
        team_name: team.team_name,
        hackathon_name: team.hackathon_name,
        project_title: team.project_title,
        project_description: team.project_description,
        max_members: team.max_members,
        leader_id: leaderIdStr,
        leader_name: leader.name || '',
        leader_email: leader.email || '',
        leader_college: leader.college || '',
        leader_github: leader.github_url || '',
        current_member_count: Array.isArray(team.members) ? team.members.length : 0,
        isLeader,
        isMember,
        userApplication
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update recruitment details
 * PATCH /api/recruitments/:id
 */
async function updateRecruitment(req, res, next) {
  try {
    const recruitmentId = req.params.id;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(recruitmentId)) {
      return res.status(400).json({ success: false, message: 'Invalid recruitment ID.' });
    }

    const rec = await Recruitment.findById(recruitmentId).populate('team_id');
    if (!rec || !rec.team_id) {
      return res.status(404).json({ success: false, message: 'Recruitment post not found.' });
    }

    const team = rec.team_id;
    if (team.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can modify this recruitment post.'
      });
    }

    const { position_title, required_skills, openings, deadline, description } = req.body;
    let hasUpdates = false;

    if (position_title && position_title.trim().length >= 2) {
      rec.position_title = position_title.trim();
      hasUpdates = true;
    }
    if (required_skills && required_skills.trim().length >= 2) {
      rec.required_skills = required_skills.trim();
      hasUpdates = true;
    }
    if (openings !== undefined && !isNaN(openings)) {
      const newOpenings = parseInt(openings, 10);
      if (newOpenings < 0) {
        return res.status(400).json({
          success: false,
          message: 'Openings cannot be negative.'
        });
      }
      const currentMemberCount = Array.isArray(team.members) ? team.members.length : 0;
      if (currentMemberCount + newOpenings > team.max_members) {
        return res.status(400).json({
          success: false,
          message: `Openings (${newOpenings}) exceed team capacity limit (${team.max_members}).`
        });
      }
      rec.openings = newOpenings;
      hasUpdates = true;
    }
    if (deadline && !isNaN(Date.parse(deadline))) {
      rec.deadline = new Date(deadline);
      hasUpdates = true;
    }
    if (description && description.trim().length >= 10) {
      rec.description = description.trim();
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    await rec.save();

    return res.status(200).json({
      success: true,
      message: 'Recruitment post updated successfully.',
      recruitment: {
        id: rec._id.toString(),
        team_id: team._id.toString(),
        position_title: rec.position_title,
        required_skills: rec.required_skills,
        openings: rec.openings,
        deadline: rec.deadline,
        description: rec.description,
        status: rec.status,
        created_at: rec.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Toggle or set recruitment status (open / closed)
 * PATCH /api/recruitments/:id/status
 */
async function updateRecruitmentStatus(req, res, next) {
  try {
    const recruitmentId = req.params.id;
    const userId = req.user.id;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(recruitmentId)) {
      return res.status(400).json({ success: false, message: 'Invalid recruitment ID.' });
    }

    if (!['open', 'closed'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be either 'open' or 'closed'."
      });
    }

    const rec = await Recruitment.findById(recruitmentId).populate('team_id', 'leader_id');
    if (!rec || !rec.team_id) {
      return res.status(404).json({ success: false, message: 'Recruitment post not found.' });
    }

    if (rec.team_id.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can change recruitment status.'
      });
    }

    rec.status = status;
    await rec.save();

    return res.status(200).json({
      success: true,
      message: `Recruitment status updated to ${status}.`,
      status
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createRecruitment,
  getAllRecruitments,
  getRecruitmentById,
  updateRecruitment,
  updateRecruitmentStatus
};
