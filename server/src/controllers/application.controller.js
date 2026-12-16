const mongoose = require('mongoose');
const Recruitment = require('../models/Recruitment');
const Team = require('../models/Team');
const JoinRequest = require('../models/JoinRequest');
const Notification = require('../models/Notification');

/**
 * Apply / Request to join a team recruitment opening
 * POST /api/recruitments/:id/apply
 */
async function applyForRecruitment(req, res, next) {
  try {
    const recruitmentId = req.params.id;
    const applicantId = req.user.id;
    const { introduction } = req.body;

    if (!mongoose.Types.ObjectId.isValid(recruitmentId)) {
      return res.status(400).json({ success: false, message: 'Invalid recruitment ID.' });
    }

    // 1. Fetch recruitment and associated team
    const recruitment = await Recruitment.findById(recruitmentId).populate('team_id').lean();
    if (!recruitment || !recruitment.team_id) {
      return res.status(404).json({ success: false, message: 'Recruitment opening not found.' });
    }

    const team = recruitment.team_id;

    // 2. Validate recruitment is open
    if (recruitment.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'This recruitment position is currently closed and no longer accepting applications.'
      });
    }

    if (recruitment.openings <= 0) {
      return res.status(400).json({
        success: false,
        message: 'There are no open vacancies remaining for this position.'
      });
    }

    // 3. Prevent leader from applying to their own team
    if (team.leader_id.toString() === applicantId) {
      return res.status(400).json({
        success: false,
        message: 'You are the leader of this team and cannot apply to your own opening.'
      });
    }

    // 4. Prevent existing team members from applying
    const isAlreadyMember = Array.isArray(team.members) && team.members.some(
      (m) => m.user_id.toString() === applicantId
    );
    if (isAlreadyMember) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this team.'
      });
    }

    // 5. Prevent duplicate applications
    const existingApp = await JoinRequest.findOne({
      recruitment_id: recruitmentId,
      applicant_id: applicantId
    }).lean();

    if (existingApp) {
      return res.status(409).json({
        success: false,
        message: `You have already submitted a join request for this opening (Current status: ${existingApp.status}).`
      });
    }

    // 6. Create new join request
    const created = await JoinRequest.create({
      recruitment_id: recruitmentId,
      applicant_id: applicantId,
      introduction: introduction.trim(),
      status: 'pending'
    });

    // 7. Notify team leader
    await Notification.create({
      user_id: team.leader_id,
      type: 'join_request',
      title: `New application for ${recruitment.position_title}`,
      message: `${req.user.name} applied to join ${team.team_name} as ${recruitment.position_title}.`,
      related_id: created._id
    });

    return res.status(201).json({
      success: true,
      message: 'Join request submitted successfully! The team leader will review your profile.',
      application: {
        id: created._id.toString(),
        recruitment_id: recruitmentId,
        applicant_id: applicantId,
        status: created.status,
        created_at: created.created_at
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all applications submitted by the current authenticated student
 * GET /api/applications/me
 */
async function getMyApplications(req, res, next) {
  try {
    const applicantId = req.user.id;

    const appDocs = await JoinRequest.find({ applicant_id: applicantId })
      .populate({
        path: 'recruitment_id',
        select: 'position_title required_skills status team_id',
        populate: {
          path: 'team_id',
          select: 'team_name hackathon_name project_title leader_id',
          populate: {
            path: 'leader_id',
            select: 'name email college'
          }
        }
      })
      .sort({ created_at: -1 })
      .lean();

    const applications = appDocs
      .filter((a) => a.recruitment_id && a.recruitment_id.team_id)
      .map((a) => {
        const rec = a.recruitment_id;
        const team = rec.team_id;
        const leader = team.leader_id || {};

        return {
          id: a._id.toString(),
          recruitment_id: rec._id.toString(),
          introduction: a.introduction,
          status: a.status,
          created_at: a.created_at,
          reviewed_at: a.reviewed_at,
          position_title: rec.position_title,
          required_skills: rec.required_skills,
          recruitment_status: rec.status,
          team_id: team._id.toString(),
          team_name: team.team_name,
          hackathon_name: team.hackathon_name,
          project_title: team.project_title,
          leader_name: leader.name || '',
          leader_email: leader.email || '',
          leader_college: leader.college || ''
        };
      });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all applications for a recruitment opening (Authorized team leader only)
 * GET /api/recruitments/:id/applications
 */
async function getRecruitmentApplications(req, res, next) {
  try {
    const recruitmentId = req.params.id;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(recruitmentId)) {
      return res.status(400).json({ success: false, message: 'Invalid recruitment ID.' });
    }

    const rec = await Recruitment.findById(recruitmentId).populate('team_id').lean();
    if (!rec || !rec.team_id) {
      return res.status(404).json({ success: false, message: 'Recruitment post not found.' });
    }

    const team = rec.team_id;
    if (team.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can review applications for this post.'
      });
    }

    const appDocs = await JoinRequest.find({ recruitment_id: recruitmentId })
      .populate('applicant_id', 'name email college bio github_url skills')
      .sort({ created_at: -1 })
      .lean();

    // Sort pending applications first, then newest
    appDocs.sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return new Date(b.created_at) - new Date(a.created_at);
    });

    const applications = appDocs
      .filter((a) => a.applicant_id)
      .map((a) => {
        const applicant = a.applicant_id;
        return {
          id: a._id.toString(),
          recruitment_id: recruitmentId,
          applicant_id: applicant._id.toString(),
          introduction: a.introduction,
          status: a.status,
          created_at: a.created_at,
          reviewed_at: a.reviewed_at,
          applicant_name: applicant.name,
          applicant_email: applicant.email,
          applicant_college: applicant.college,
          applicant_bio: applicant.bio || '',
          applicant_github: applicant.github_url || '',
          applicant_skills: [...(applicant.skills || [])].sort((x, y) => x.localeCompare(y))
        };
      });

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
        leader_id: team.leader_id.toString(),
        team_name: team.team_name,
        max_members: team.max_members,
        current_member_count: Array.isArray(team.members) ? team.members.length : 0
      },
      count: applications.length,
      applications
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update application status (Accept / Reject) with atomic updates and rollback safety
 * PATCH /api/applications/:id/status
 */
async function updateApplicationStatus(req, res, next) {
  try {
    const applicationId = req.params.id;
    const userId = req.user.id;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID.' });
    }

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be either 'accepted' or 'rejected'."
      });
    }

    // 1. Fetch join request, recruitment, and team
    const application = await JoinRequest.findById(applicationId)
      .populate({
        path: 'recruitment_id',
        populate: { path: 'team_id' }
      })
      .lean();

    if (!application || !application.recruitment_id || !application.recruitment_id.team_id) {
      return res.status(404).json({ success: false, message: 'Join application not found.' });
    }

    const recruitment = application.recruitment_id;
    const team = recruitment.team_id;

    // 2. Authorization check: only leader can manage applications
    if (team.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can accept or reject applications.'
      });
    }

    // 3. Check if already processed
    if (application.status === status) {
      return res.status(400).json({
        success: false,
        message: `This application has already been ${status}.`
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This application has already been ${application.status} and cannot be modified.`
      });
    }

    if (status === 'rejected') {
      const updated = await JoinRequest.findOneAndUpdate(
        { _id: applicationId, status: 'pending' },
        { status: 'rejected', reviewed_at: new Date() },
        { returnDocument: 'after' }
      );

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: 'This application has already been processed.'
        });
      }

      await Notification.create({
        user_id: application.applicant_id,
        type: 'application_rejected',
        title: `Application update for ${team.team_name}`,
        message: `Your application for ${recruitment.position_title} in ${team.team_name} was not selected.`,
        related_id: application._id
      });

      return res.status(200).json({
        success: true,
        message: 'Application rejected.',
        applicationId,
        status
      });
    }

    // --- Accepting application safely ---
    // Step A: Atomically claim the pending join request
    const claimedApp = await JoinRequest.findOneAndUpdate(
      { _id: applicationId, status: 'pending' },
      { status: 'accepted', reviewed_at: new Date() },
      { returnDocument: 'after' }
    );

    if (!claimedApp) {
      return res.status(400).json({
        success: false,
        message: 'This application has already been processed.'
      });
    }

    // Step B: Atomically decrement openings if openings > 0
    const prevRecStatus = recruitment.status;
    const decrementedRec = await Recruitment.findOneAndUpdate(
      { _id: recruitment._id, openings: { $gt: 0 } },
      { $inc: { openings: -1 } },
      { returnDocument: 'after' }
    );

    if (!decrementedRec) {
      // Revert join request back to pending
      await JoinRequest.findByIdAndUpdate(applicationId, {
        status: 'pending',
        reviewed_at: null
      });
      return res.status(400).json({
        success: false,
        message: 'Cannot accept application. There are no remaining vacancies for this opening.'
      });
    }

    // Step C: Atomically add applicant to team if not already a member and below max_members
    const updatedTeam = await Team.findOneAndUpdate(
      {
        _id: team._id,
        'members.user_id': { $ne: application.applicant_id },
        $expr: { $lt: [{ $size: '$members' }, '$max_members'] }
      },
      {
        $push: {
          members: {
            user_id: application.applicant_id,
            member_role: recruitment.position_title,
            joined_at: new Date()
          }
        }
      },
      { returnDocument: 'after' }
    );

    if (!updatedTeam) {
      // Roll back recruitment openings and join request status
      await Recruitment.findByIdAndUpdate(recruitment._id, {
        $inc: { openings: 1 },
        status: prevRecStatus
      });
      await JoinRequest.findByIdAndUpdate(applicationId, {
        status: 'pending',
        reviewed_at: null
      });

      // Check whether user was already a member or team was full
      const freshTeam = await Team.findById(team._id).lean();
      const alreadyMember = freshTeam?.members?.some(
        (m) => m.user_id.toString() === application.applicant_id.toString()
      );

      return res.status(400).json({
        success: false,
        message: alreadyMember
          ? 'This student is already a member of the team.'
          : `Cannot accept application. Team has reached its maximum size limit of ${team.max_members} members.`
      });
    }

    // Step D: Close recruitment automatically if openings reached 0
    if (decrementedRec.openings <= 0 && decrementedRec.status !== 'closed') {
      await Recruitment.findByIdAndUpdate(recruitment._id, { status: 'closed' });
    }

    // Step E: Notify applicant
    await Notification.create({
      user_id: application.applicant_id,
      type: 'application_accepted',
      title: `Welcome to ${team.team_name}!`,
      message: `Your application for ${recruitment.position_title} in ${team.team_name} has been accepted.`,
      related_id: team._id
    });

    return res.status(200).json({
      success: true,
      message: 'Application accepted! The student has been added to your team roster.',
      applicationId,
      status
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  applyForRecruitment,
  getMyApplications,
  getRecruitmentApplications,
  updateApplicationStatus
};
