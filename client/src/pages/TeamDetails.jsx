import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Users, Trophy, Calendar, Mail, CheckCircle2, XCircle, AlertCircle, 
  ArrowLeft, GraduationCap, Briefcase, Plus, Send, Clock 
} from 'lucide-react';
import GithubIcon from '../components/GithubIcon';
import { teamService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import ApplyModal from '../components/ApplyModal';
import ContactModal from '../components/ContactModal';

export default function TeamDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [activeRecruitmentForApply, setActiveRecruitmentForApply] = useState(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState(null);

  const fetchTeamDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await teamService.getTeamById(id);
      if (res.success && res.team) {
        setTeam(res.team);
      } else {
        setError('Team not found.');
      }
    } catch (err) {
      console.error('Error fetching team details:', err);
      setError(err.response?.data?.message || 'Failed to fetch team details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamDetails();
  }, [id]);

  const handleApplyClick = (recruitment) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setActiveRecruitmentForApply({
      ...recruitment,
      team_name: team.team_name,
      hackathon_name: team.hackathon_name,
    });
  };

  const handleContactClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setIsContactOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner text="Loading team project and member details..." size="lg" />
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="min-h-screen bg-slate-50 py-16 px-4">
        <div className="max-w-md mx-auto bg-white p-6 rounded-2xl border border-slate-200 text-center shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-800 mb-1">Team Not Found</h2>
          <p className="text-xs text-slate-500 mb-4">{error || 'The requested team does not exist.'}</p>
          <Link
            to="/explore"
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700"
          >
            Back to Explore Teams
          </Link>
        </div>
      </div>
    );
  }

  // Format creation date
  const createdDate = new Date(team.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all teams</span>
          </Link>
        </div>

        {/* Success Alert Banner */}
        {successBanner && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{successBanner}</span>
            </div>
            <button
              onClick={() => setSuccessBanner(null)}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Team Banner Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-indigo-700 bg-indigo-50 rounded-md border border-indigo-100">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{team.hackathon_name}</span>
                </span>
                <span className="text-xs text-slate-400">&bull;</span>
                <span className="text-xs font-medium text-slate-500">
                  Formed on {createdDate}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
                {team.team_name}
              </h1>

              <p className="text-base font-semibold text-indigo-600 mb-4">
                Project: {team.project_title}
              </p>

              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                {team.project_description}
              </p>
            </div>

            {/* Team Meta & Contact Action */}
            <div className="md:w-72 bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Team Status
                </span>
                <div className="flex items-center justify-between text-xs text-slate-700 mb-1.5">
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Roster Size:</span>
                  </span>
                  <strong>{team.members?.length || 1} / {team.max_members} members</strong>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <span className="flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>Openings:</span>
                  </span>
                  <strong>{team.recruitments?.filter(r => r.status === 'open').length || 0} active</strong>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-200 space-y-2">
                {!team.isLeader && (
                  <button
                    onClick={handleContactClick}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-colors shadow-sm"
                  >
                    <Mail className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Contact Team Leader</span>
                  </button>
                )}

                {team.isLeader && (
                  <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-100 text-center">
                    <span className="text-xs font-semibold text-indigo-800">
                      ★ You are the Leader of this Team
                    </span>
                    <Link
                      to="/dashboard?tab=teams"
                      className="block text-[11px] text-indigo-600 hover:underline mt-1"
                    >
                      Manage Team in Dashboard &rarr;
                    </Link>
                  </div>
                )}

                {team.isMember && !team.isLeader && (
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-100 text-center">
                    <span className="text-xs font-semibold text-emerald-800">
                      ✓ You are a Confirmed Member
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Grid: Left: Open Recruitments, Right: Team Members */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column (2 Cols): Open Recruitments */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recruitment Positions
                </h2>
                <p className="text-xs text-slate-500">
                  Roles this team needs to complete their hackathon squad.
                </p>
              </div>
              <Badge variant="indigo" size="sm">
                {team.recruitments?.length || 0} Total Listings
              </Badge>
            </div>

            {team.recruitments && team.recruitments.length > 0 ? (
              <div className="space-y-4">
                {team.recruitments.map((rec) => {
                  const isOpen = rec.status === 'open';
                  const skills = rec.required_skills
                    ? rec.required_skills.split(',').map((s) => s.trim())
                    : [];

                  // Check if current user has an application for this specific recruitment
                  const existingApp = team.userApplications?.find(
                    (app) => app.recruitment_id === rec.id
                  );

                  const deadlineFormatted = rec.deadline
                    ? new Date(rec.deadline).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : 'Flexible';

                  return (
                    <div
                      key={rec.id}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-bold text-slate-900">
                              {rec.position_title}
                            </h3>
                            <Badge variant={isOpen ? 'emerald' : 'slate'} size="xs">
                              {isOpen ? `Open (${rec.openings} available)` : 'Closed'}
                            </Badge>
                          </div>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Apply before: <strong className="text-slate-700">{deadlineFormatted}</strong>
                          </span>
                        </div>

                        {/* Apply Action Button / Status Badge */}
                        <div>
                          {team.isLeader ? (
                            <Link
                              to="/dashboard?tab=teams"
                              className="text-xs font-medium text-indigo-600 hover:underline"
                            >
                              Review Applicants ({rec.total_applicants_count || 0})
                            </Link>
                          ) : team.isMember ? (
                            <span className="text-xs font-medium text-slate-400">
                              Already in Team
                            </span>
                          ) : existingApp ? (
                            <div className="text-right">
                              <Badge
                                variant={
                                  existingApp.status === 'accepted'
                                    ? 'emerald'
                                    : existingApp.status === 'rejected'
                                    ? 'rose'
                                    : 'amber'
                                }
                                size="sm"
                              >
                                Application {existingApp.status.toUpperCase()}
                              </Badge>
                              <span className="block text-[10px] text-slate-400 mt-0.5">
                                Submitted {new Date(existingApp.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          ) : isOpen ? (
                            <button
                              onClick={() => handleApplyClick(rec)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Apply to Join</span>
                            </button>
                          ) : (
                            <span className="text-xs font-medium text-slate-400 italic">
                              Recruitment Closed
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {rec.description}
                      </p>

                      {/* Required Skills Badges */}
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-slate-400">
                          Required:
                        </span>
                        {skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
                No active recruitment postings listed for this team.
              </div>
            )}
          </div>

          {/* Right Column (1 Col): Team Leader & Members Roster */}
          <div className="space-y-6">
            {/* Team Leader Profile Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Team Leader
                </span>
                <Badge variant="purple" size="xs">Leader</Badge>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-full bg-indigo-600 text-white font-bold text-base flex items-center justify-center flex-shrink-0 shadow-sm">
                  {team.leader_name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{team.leader_name}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                    <span>{team.leader_college}</span>
                  </p>
                  {team.leader_github && (
                    <a
                      href={team.leader_github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:underline mt-1 font-medium"
                    >
                      <GithubIcon className="w-3 h-3" />
                      <span>GitHub Profile</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Current Team Members Roster */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Current Members ({team.members?.length || 0})
                </span>
                <span className="text-xs text-slate-400">
                  Max: {team.max_members}
                </span>
              </div>

              <div className="space-y-3">
                {team.members && team.members.length > 0 ? (
                  team.members.map((member) => (
                    <div
                      key={member.user_id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3"
                    >
                      <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-semibold text-xs flex items-center justify-center flex-shrink-0">
                        {member.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {member.name}
                          </p>
                          <span className="text-[10px] font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                            {member.member_role}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {member.college}
                        </p>

                        {/* Member Skills */}
                        {member.skills && member.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {member.skills.slice(0, 3).map((sk, sIdx) => (
                              <span
                                key={sIdx}
                                className="text-[10px] bg-white text-slate-600 px-1.5 py-0.2 rounded border border-slate-200"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No confirmed members yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Join Request Pitch Modal */}
      {activeRecruitmentForApply && (
        <ApplyModal
          recruitment={activeRecruitmentForApply}
          isOpen={!!activeRecruitmentForApply}
          onClose={() => setActiveRecruitmentForApply(null)}
          onSuccess={(msg) => {
            setSuccessBanner(msg);
            fetchTeamDetails();
          }}
        />
      )}

      {/* In-App Contact Leader Modal */}
      {isContactOpen && (
        <ContactModal
          team={team}
          isOpen={isContactOpen}
          onClose={() => setIsContactOpen(false)}
          onSuccess={(msg) => setSuccessBanner(msg)}
        />
      )}
    </div>
  );
}
