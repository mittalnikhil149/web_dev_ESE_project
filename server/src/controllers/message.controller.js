const mongoose = require('mongoose');
const Team = require('../models/Team');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

/**
 * Send a contact message to a team leader
 * POST /api/teams/:id/contact
 */
async function sendContactMessage(req, res, next) {
  try {
    const teamId = req.params.id;
    const senderId = req.user.id;
    const { subject, message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID.' });
    }

    if (!subject || typeof subject !== 'string' || subject.trim().length < 3) {
      return res.status(400).json({ success: false, message: 'Message subject is required (min 3 characters).' });
    }

    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Message content is required (min 10 characters).' });
    }

    const team = await Team.findById(teamId).select('leader_id team_name').lean();
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leader_id.toString() === senderId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot send a contact message to yourself.'
      });
    }

    const created = await Message.create({
      team_id: teamId,
      sender_id: senderId,
      subject: subject.trim(),
      message: message.trim()
    });

    await Notification.create({
      user_id: team.leader_id,
      type: 'new_message',
      title: `New inquiry for ${team.team_name}`,
      message: `${req.user.name} sent a message: "${subject.trim()}"`,
      related_id: created._id
    });

    return res.status(201).json({
      success: true,
      message: 'Your message has been sent to the team leader!',
      messageId: created._id.toString()
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all contact messages received by current user (Team Leader)
 * GET /api/messages/received
 */
async function getMyReceivedMessages(req, res, next) {
  try {
    const leaderId = req.user.id;

    const ledTeams = await Team.find({ leader_id: leaderId }).select('_id').lean();
    const teamIds = ledTeams.map((t) => t._id);

    const msgDocs = await Message.find({ team_id: { $in: teamIds } })
      .populate('team_id', 'team_name project_title')
      .populate('sender_id', 'name email college')
      .sort({ created_at: -1 })
      .lean();

    const messages = msgDocs
      .filter((m) => m.team_id && m.sender_id)
      .map((m) => ({
        id: m._id.toString(),
        team_id: m.team_id._id.toString(),
        subject: m.subject,
        message: m.message,
        created_at: m.created_at,
        team_name: m.team_id.team_name,
        project_title: m.team_id.project_title,
        sender_id: m.sender_id._id.toString(),
        sender_name: m.sender_id.name,
        sender_email: m.sender_id.email,
        sender_college: m.sender_id.college
      }));

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get messages for a specific team (Leader only)
 * GET /api/teams/:id/messages
 */
async function getTeamMessages(req, res, next) {
  try {
    const teamId = req.params.id;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(teamId)) {
      return res.status(400).json({ success: false, message: 'Invalid team ID.' });
    }

    const team = await Team.findById(teamId).select('leader_id').lean();
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (team.leader_id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Only the team leader can view messages sent to this team.'
      });
    }

    const msgDocs = await Message.find({ team_id: teamId })
      .populate('sender_id', 'name email college')
      .sort({ created_at: -1 })
      .lean();

    const messages = msgDocs
      .filter((m) => m.sender_id)
      .map((m) => ({
        id: m._id.toString(),
        subject: m.subject,
        message: m.message,
        created_at: m.created_at,
        sender_id: m.sender_id._id.toString(),
        sender_name: m.sender_id.name,
        sender_email: m.sender_id.email,
        sender_college: m.sender_id.college
      }));

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  sendContactMessage,
  getMyReceivedMessages,
  getTeamMessages
};
