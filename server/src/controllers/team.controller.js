const mongoose = require('mongoose');
const Team = require('../models/Team');
const Recruitment = require('../models/Recruitment');
const JoinRequest = require('../models/JoinRequest');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Create a new team
 * POST /api/teams
 */
async function createTeam(req, res, next) {
  try {
    const leaderId = req.user.id;
    const {
      team_name,
      hackathon_name,
      project_title,
      project_description,
      max_members = 4,
      leader_role = 'Team Leader'
    } = req.body;

    // Create team and automatically add creator as leader in members array
    const createdTeam = await Team.create({
      team_name: team_name.trim(),
      leader_id: leaderId,
      hackathon_name: hackathon_name.trim(),
      project_title: project_title.trim(),
      project_description: project_description.trim(),
      max_members: parseInt(max_members, 10),
      members: [
        {
          user_id: leaderId,
          member_role: (leader_role && leader_role.trim()) || 'Team Leader',
          joined_at: new Date()
        }
      ]
    });

    const populated = await Team.findById(createdTeam._id)
      .populate('leader_id', 'name email college')
      .lean();

    const leader = populated.leader_id || {};

    return res.status(201).json({
      success: true,
      message: 'Team created successfully! You are now the team leader.',
      team: {
        id: populated._id.toString(),
        team_name: populated.team_name,
        leader_id: leader._id ? leader._id.toString() : leaderId,
        hackathon_name: populated.hackathon_name,
        project_title: populated.project_title,
        project_description: populated.project_description,
        max_members: populated.max_members,
        created_at: populated.created_at,
        leader_name: leader.name || req.user.name,
        leader_email: leader.email || req.user.email,
        leader_college: leader.college || req.user.college
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all teams with member counts and leader info
 * GET /api/teams
 */
async function getAllTeams(req, res, next) {
  try {
    const { search, hackathon } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { team_name: regex },
        { project_title: regex },
        { hackathon_name: regex }
      ];
    }

    if (hackathon && hackathon.trim()) {
      filter.hackathon_name = new RegExp(escapeRegex(hackathon.trim()), 'i');
    }

    const teamDocs = await Team.find(filter)
      .populate('leader_id', 'name college')
      .sort({ created_at: -1 })
      .lean();

    const teamIds = teamDocs.map((t) => t._id);
    const openRecruitments = await Recruitment.aggregate([
      { $match: { team_id: { $in: teamIds }, status: 'open' } },
      { $group: { _id: '$team_id', count: { $sum: 1 } } }
    ]);
    const openRecMap = new Map(openRecruitments.map((r) => [r._id.toString(), r.count]));

    const teams = teamDocs.map((t) => ({
      id: t._id.toString(),
      team_name: t.team_name,
      leader_id: t.leader_id?._id ? t.leader_id._id.toString() : t.leader_id?.toString(),
      hackathon_name: t.hackathon_name,
      project_title: t.project_title,
      project_description: t.project_description,
      max_members: t.max_members,
      created_at: t.created_at,
      leader_name: t.leader_id?.name || '',
      leader_college: t.leader_id?.college || '',
      current_member_count: Array.isArray(t.members) ? t.members.length : 0,
      open_recruitments_count: openRecMap.get(t._id.toString()) || 0
    }));

    return res.status(200).json({
      success: true,
      count: teams.length,
      teams
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Format populated team members into API response shape
 */
function formatMembers(teamMembers = []) {
  return [...teamMembers]
    .sort((a, b) => new Date(a.joined_at) - new Date(b.joined_at))
    .filter((m) => m.user_id)
    .map((m) => {
      const u = m.user_id;
      return {
        membership_id: m._id.toString(),
        member_role: m.member_role,
        joined_at: m.joined_at,
        user_id: u._id.toString(),
        name: u.name,
        email: u.email,
        college: u.college,
        bio: u.bio || '',
        github_url: u.github_url || '',
        skills: [...(u.skills || [])].sort((a, b) => a.localeCompare(b))
      };
    });
}

/**
 * Get single team details by ID with members and recruitments
 * GET /api/teams/:id
 */
async function getTeamById(req, res, next) {
  try {
    const teamId = req.params.id;
    const currentUserId = req.user ? req.user.id : null;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID.' });
    }

    const teamDoc = await Team.findById(teamId)
      .populate('leader_id', 'name email college github_url')
      .populate('members.user_id', 'name email college bio github_url skills')
      .lean();

    if (!teamDoc) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const members = formatMembers(teamDoc.members);

    // Fetch recruitments for this team
    const recruitmentDocs = await Recruitment.find({ team_id: teamId })
      .sort({ status: -1, created_at: -1 })
      .lean();

    const recIds = recruitmentDocs.map((r) => r._id);

    // Aggregate applicant counts per recruitment
    const appCounts = await JoinRequest.aggregate([
      { $match: { recruitment_id: { $in: recIds } } },
      {
        $group: {
          _id: '$recruitment_id',
          total: { $sum: 1 },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          }
        }
      }
    ]);
    const countMap = new Map(appCounts.map((c) => [c._id.toString(), c]));

    const recruitments = recruitmentDocs.map((r) => {
      const counts = countMap.get(r._id.toString()) || { total: 0, pending: 0 };
      return {
        id: r._id.toString(),
        team_id: r.team_id.toString(),
        position_title: r.position_title,
        required_skills: r.required_skills,
        openings: r.openings,
        deadline: r.deadline,
        description: r.description,
        status: r.status,
        created_at: r.created_at,
        total_applicants_count: counts.total,
        pending_applicants_count: counts.pending
      };
    });

    const leader = teamDoc.leader_id || {};
    const leaderIdStr = leader._id ? leader._id.toString() : '';

    let userApplications = [];
    let isMember = false;
    let isLeader = false;

    if (currentUserId) {
      isLeader = leaderIdStr === currentUserId;
      isMember = members.some((m) => m.user_id === currentUserId);

      if (recIds.length > 0) {
        const appDocs = await JoinRequest.find({
          recruitment_id: { $in: recIds },
          applicant_id: currentUserId
        })
          .select('recruitment_id status created_at')
          .lean();

        userApplications = appDocs.map((a) => ({
          id: a._id.toString(),
          recruitment_id: a.recruitment_id.toString(),
          status: a.status,
          created_at: a.created_at
        }));
      }
    }

    return res.status(200).json({
      success: true,
      team: {
        id: teamDoc._id.toString(),
        team_name: teamDoc.team_name,
        leader_id: leaderIdStr,
        hackathon_name: teamDoc.hackathon_name,
        project_title: teamDoc.project_title,
        project_description: teamDoc.project_description,
        max_members: teamDoc.max_members,
        created_at: teamDoc.created_at,
        leader_name: leader.name || '',
        leader_email: leader.email || '',
        leader_college: leader.college || '',
        leader_github: leader.github_url || '',
        current_member_count: members.length,
        isLeader,
        isMember,
        userApplications,
        members,
        recruitments
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update team details (Only authorized team leader)
 * PATCH /api/teams/:id
 */
async function updateTeam(req, res, next) {
  try {
    const teamId = req.params.id;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID.' });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can modify team information.'
      });
    }

    const { team_name, hackathon_name, project_title, project_description, max_members } = req.body;
    let hasUpdates = false;

    if (team_name && team_name.trim().length >= 2) {
      team.team_name = team_name.trim();
      hasUpdates = true;
    }
    if (hackathon_name && hackathon_name.trim().length >= 2) {
      team.hackathon_name = hackathon_name.trim();
      hasUpdates = true;
    }
    if (project_title && project_title.trim().length >= 3) {
      team.project_title = project_title.trim();
      hasUpdates = true;
    }
    if (project_description && project_description.trim().length >= 10) {
      team.project_description = project_description.trim();
      hasUpdates = true;
    }
    if (max_members !== undefined && !isNaN(max_members)) {
      const parsedMax = parseInt(max_members, 10);
      if (parsedMax < 2 || parsedMax > 10) {
        return res.status(400).json({
          success: false,
          message: 'Max team members must be a number between 2 and 10.'
        });
      }
      if (parsedMax < team.members.length) {
        return res.status(400).json({
          success: false,
          message: `Cannot set max members below current member count (${team.members.length}).`
        });
      }
      team.max_members = parsedMax;
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    await team.save();

    return res.status(200).json({
      success: true,
      message: 'Team updated successfully.',
      team: {
        id: team._id.toString(),
        team_name: team.team_name,
        leader_id: team.leader_id.toString(),
        hackathon_name: team.hackathon_name,
        project_title: team.project_title,
        project_description: team.project_description,
        max_members: team.max_members,
        created_at: team.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get team members
 * GET /api/teams/:id/members
 */
async function getTeamMembers(req, res, next) {
  try {
    const teamId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID.' });
    }

    const team = await Team.findById(teamId)
      .populate('members.user_id', 'name email college bio github_url skills')
      .lean();

    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    const members = formatMembers(team.members);

    return res.status(200).json({
      success: true,
      count: members.length,
      members
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createTeam,
  getAllTeams,
  getTeamById,
  updateTeam,
  getTeamMembers
};
