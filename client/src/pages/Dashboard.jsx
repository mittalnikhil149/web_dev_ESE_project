import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Briefcase, FileText, Mail, Settings, 
  Plus, Check, X, Clock, AlertCircle, CheckCircle2, Trophy, 
  GraduationCap, ExternalLink, RefreshCw, Send, ChevronDown, ChevronUp 
} from 'lucide-react';
import GithubIcon from '../components/GithubIcon';
import { useAuth } from '../context/AuthContext';
import { applicationService, teamService, recruitmentService, messageService } from '../services/api';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import CreateTeamModal from '../components/CreateTeamModal';
import CreateRecruitmentModal from '../components/CreateRecruitmentModal';

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading, updateProfile, refreshUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Active tab: 'applications', 'teams', 'messages', 'profile'
  const activeTab = searchParams.get('tab') || 'applications';

  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  // Data states
  const [myApplications, setMyApplications] = useState([]);
  const [teamsLed, setTeamsLed] = useState([]);
  const [receivedMessages, setReceivedMessages] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Modals state
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isCreateRecruitmentOpen, setIsCreateRecruitmentOpen] = useState(false);
  const [selectedTeamForRecruitment, setSelectedTeamForRecruitment] = useState(null);

  // Expanded recruitment applicants map: { [recruitmentId]: applicationsList }
  const [expandedRecruitments, setExpandedRecruitments] = useState({});
  const [recruitmentApplicants, setRecruitmentApplicants] = useState({});
  const [loadingApplicantsFor, setLoadingApplicantsFor] = useState(null);

  // Profile Edit State
  const [profileForm, setProfileForm] = useState({
    name: '',
    college: '',
    bio: '',
    github_url: '',
    skills: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', { state: { message: 'Please log in to access your dashboard.' } });
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Sync profile form when user object updates
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        college: user.college || '',
        bio: user.bio || '',
        github_url: user.github_url || '',
        skills: user.skills ? user.skills.join(', ') : '',
      });
    }
  }, [user]);

  // Load Dashboard Data
  const loadDashboardData = async () => {
    if (!isAuthenticated) return;
    setLoadingData(true);
    setActionError(null);
    try {
      // 1. Fetch user applications
      const appsRes = await applicationService.getMyApplications();
      if (appsRes.success) {
        setMyApplications(appsRes.applications || []);
      }

      // 2. Fetch teams led by current user with full details
      const userRes = await refreshUser();
      if (userRes && userRes.teamsLed) {
        // Fetch detailed info for each team led
        const detailedTeams = await Promise.all(
          userRes.teamsLed.map((t) => teamService.getTeamById(t.id).then((r) => r.team))
        );
        setTeamsLed(detailedTeams.filter(Boolean));
      }

      // 3. Fetch received inquiries / messages
      const msgRes = await messageService.getMyReceivedMessages();
      if (msgRes.success) {
        setReceivedMessages(msgRes.messages || []);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setActionError('Could not sync latest dashboard data.');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  // Toggle viewing applicants for a recruitment opening
  const toggleApplicants = async (recruitmentId) => {
    const isExpanded = !!expandedRecruitments[recruitmentId];

    if (isExpanded) {
      setExpandedRecruitments((prev) => ({ ...prev, [recruitmentId]: false }));
      return;
    }

    // Expand & fetch applicants if not loaded yet
    setExpandedRecruitments((prev) => ({ ...prev, [recruitmentId]: true }));
    setLoadingApplicantsFor(recruitmentId);
    try {
      const res = await applicationService.getRecruitmentApplications(recruitmentId);
      if (res.success) {
        setRecruitmentApplicants((prev) => ({
          ...prev,
          [recruitmentId]: res.applications || [],
        }));
      }
    } catch (err) {
      console.error('Failed to fetch applicants:', err);
    } finally {
      setLoadingApplicantsFor(null);
    }
  };

  // Handle Accept or Reject applicant
  const handleUpdateApplicationStatus = async (recruitmentId, applicationId, newStatus) => {
    setActionError(null);
    setActionMessage(null);
    try {
      const res = await applicationService.updateApplicationStatus(applicationId, newStatus);
      if (res.success) {
        setActionMessage(
          newStatus === 'accepted'
            ? 'Applicant approved! They are now added to your team roster and vacancy has been updated.'
            : 'Application marked as rejected.'
        );

        // Refresh applicants for this recruitment
        const updatedAppsRes = await applicationService.getRecruitmentApplications(recruitmentId);
        if (updatedAppsRes.success) {
          setRecruitmentApplicants((prev) => ({
            ...prev,
            [recruitmentId]: updatedAppsRes.applications,
          }));
        }

        // Refresh teams led to update roster and member count
        loadDashboardData();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update application status.';
      setActionError(msg);
    }
  };

  // Toggle recruitment status (open / closed)
  const handleToggleRecruitmentStatus = async (recruitmentId, currentStatus) => {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    try {
      const res = await recruitmentService.updateStatus(recruitmentId, newStatus);
      if (res.success) {
        setActionMessage(`Recruitment status updated to ${newStatus}.`);
        loadDashboardData();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to change status.';
      setActionError(msg);
    }
  };

  // Handle Profile Update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setActionError(null);
    setActionMessage(null);
    setProfileSaving(true);
    try {
      await updateProfile(profileForm);
      setActionMessage('Your student profile and skills have been updated successfully.');
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  if (authLoading || (!user && loadingData)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner text="Loading your dashboard..." size="lg" />
      </div>
    );
  }

  const isLeader = teamsLed.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* User Welcome Banner Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-indigo-100 flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {user?.name}
                </h1>
                {isLeader && (
                  <Badge variant="purple" size="xs">Team Leader</Badge>
                )}
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                <span>{user?.college}</span>
                <span className="text-slate-300">&bull;</span>
                <span>{user?.email}</span>
              </p>
              {user?.skills && user.skills.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {user.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setIsCreateTeamOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create New Team</span>
            </button>
            <button
              onClick={loadDashboardData}
              title="Refresh Data"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {actionMessage && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{actionMessage}</span>
            </div>
            <button onClick={() => setActionMessage(null)} className="text-xs font-bold text-emerald-700 hover:text-emerald-900">
              ✕
            </button>
          </div>
        )}

        {actionError && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError(null)} className="text-xs font-bold text-rose-700 hover:text-rose-900">
              ✕
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 mb-6 flex overflow-x-auto space-x-1 sm:space-x-4">
          <button
            onClick={() => setActiveTab('applications')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'applications'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Applications ({myApplications.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('teams')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'teams'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>My Teams & Recruitment ({teamsLed.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'messages'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Received Inquiries ({receivedMessages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 px-3 text-xs sm:text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
              activeTab === 'profile'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Edit Profile & Skills</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: MY APPLICATIONS (Student View) */}
        {/* ======================================================== */}
        {activeTab === 'applications' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Submitted Join Requests</h2>
                <p className="text-xs text-slate-500">Track real-time acceptance status from team leaders.</p>
              </div>
              <Link
                to="/explore"
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                + Browse More Openings
              </Link>
            </div>

            {myApplications.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myApplications.map((app) => {
                  const statusColors = {
                    pending: 'amber',
                    accepted: 'emerald',
                    rejected: 'rose',
                  };

                  const createdDate = new Date(app.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <div
                      key={app.id}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">
                            {app.hackathon_name}
                          </span>
                          <h3 className="text-base font-bold text-slate-900 mt-0.5">
                            {app.position_title}
                          </h3>
                          <p className="text-xs text-slate-500">
                            Team: <strong className="text-slate-700">{app.team_name}</strong> &bull; "{app.project_title}"
                          </p>
                        </div>
                        <Badge variant={statusColors[app.status] || 'indigo'} size="sm">
                          {app.status === 'accepted' ? '✓ Accepted' : app.status === 'rejected' ? '✕ Rejected' : '⏳ Pending Review'}
                        </Badge>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600 border border-slate-100">
                        <span className="font-semibold text-slate-700 block mb-0.5">Your Pitch Note:</span>
                        <p className="italic">"{app.introduction}"</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                        <span>Submitted on {createdDate}</span>
                        <Link
                          to={`/teams/${app.team_id}`}
                          className="font-medium text-indigo-600 hover:underline"
                        >
                          View Team Page &rarr;
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Briefcase}
                title="No join requests submitted yet"
                description="Explore active recruitment posts and send your first application with a quick pitch."
                action={
                  <Link
                    to="/explore"
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors inline-block"
                  >
                    Explore Hackathon Openings
                  </Link>
                }
              />
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: MY TEAMS & RECRUITMENT (Team Leader View) */}
        {/* ======================================================== */}
        {activeTab === 'teams' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Teams You Lead</h2>
                <p className="text-xs text-slate-500">
                  Publish openings, review applicants, and manage your hackathon roster.
                </p>
              </div>
              <button
                onClick={() => setIsCreateTeamOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm self-start"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Another Team</span>
              </button>
            </div>

            {teamsLed.length > 0 ? (
              teamsLed.map((t) => (
                <div
                  key={t.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6"
                >
                  {/* Team Card Header */}
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100">
                          {t.hackathon_name}
                        </span>
                        <span className="text-xs text-slate-400">&bull;</span>
                        <span className="text-xs text-slate-500">
                          Roster: <strong>{t.members?.length || 1} / {t.max_members}</strong> members
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">
                        {t.team_name}
                      </h3>
                      <p className="text-sm font-semibold text-slate-700 mt-0.5">
                        Project: {t.project_title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                        {t.project_description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedTeamForRecruitment(t.id);
                          setIsCreateRecruitmentOpen(true);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Post Opening</span>
                      </button>

                      <Link
                        to={`/teams/${t.id}`}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                      >
                        Public Page
                      </Link>
                    </div>
                  </div>

                  {/* Current Team Members Roster */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                      Current Team Members ({t.members?.length || 0})
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {t.members?.map((m) => (
                        <div
                          key={m.user_id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                              {m.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 truncate">{m.name}</p>
                              <p className="text-[10px] text-slate-500 truncate">{m.member_role}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recruitment Openings & Applicant Review */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Recruitment Openings ({t.recruitments?.length || 0})
                      </h4>
                    </div>

                    {t.recruitments && t.recruitments.length > 0 ? (
                      <div className="space-y-4">
                        {t.recruitments.map((rec) => {
                          const isExpanded = !!expandedRecruitments[rec.id];
                          const applicants = recruitmentApplicants[rec.id] || [];
                          const isOpen = rec.status === 'open';

                          return (
                            <div
                              key={rec.id}
                              className="rounded-xl border border-slate-200 overflow-hidden bg-white"
                            >
                              {/* Header row */}
                              <div className="p-4 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200">
                                <div>
                                  <div className="flex items-center gap-2 mb-0.5">
                                    <h5 className="text-sm font-bold text-slate-900">
                                      {rec.position_title}
                                    </h5>
                                    <Badge variant={isOpen ? 'emerald' : 'slate'} size="xs">
                                      {isOpen ? `Open (${rec.openings} spots)` : 'Closed'}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-slate-500">
                                    Skills: <strong className="text-slate-700">{rec.required_skills}</strong> &bull; Deadline: {new Date(rec.deadline).toLocaleDateString()}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2">
                                  {/* Toggle Open/Closed Status */}
                                  <button
                                    onClick={() => handleToggleRecruitmentStatus(rec.id, rec.status)}
                                    className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded border border-slate-300 transition-colors"
                                  >
                                    {isOpen ? 'Close Opening' : 'Reopen'}
                                  </button>

                                  {/* Toggle Applicants Drawer */}
                                  <button
                                    onClick={() => toggleApplicants(rec.id)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded border border-indigo-200 transition-colors"
                                  >
                                    <span>Applicants ({rec.total_applicants_count || 0})</span>
                                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                              </div>

                              {/* Expandable Applicants List */}
                              {isExpanded && (
                                <div className="p-4 bg-white space-y-3">
                                  {loadingApplicantsFor === rec.id ? (
                                    <LoadingSpinner text="Loading applicants..." size="sm" />
                                  ) : applicants.length > 0 ? (
                                    <div className="space-y-3">
                                      {applicants.map((app) => (
                                        <div
                                          key={app.id}
                                          className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                        >
                                          {/* Applicant Profile Info */}
                                          <div className="space-y-1.5 flex-1">
                                            <div className="flex items-center gap-2">
                                              <span className="text-sm font-bold text-slate-900">
                                                {app.applicant_name}
                                              </span>
                                              <span className="text-xs text-slate-500">
                                                &bull; {app.applicant_college}
                                              </span>
                                              {app.applicant_github && (
                                                <a
                                                  href={app.applicant_github}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  className="text-slate-400 hover:text-slate-700"
                                                >
                                                  <GithubIcon className="w-3.5 h-3.5" />
                                                </a>
                                              )}
                                            </div>

                                            {/* Pitch message */}
                                            <p className="text-xs text-slate-700 bg-white p-2 rounded border border-slate-200 italic">
                                              "{app.introduction}"
                                            </p>

                                            {/* Skills */}
                                            {app.applicant_skills && app.applicant_skills.length > 0 && (
                                              <div className="flex flex-wrap gap-1">
                                                {app.applicant_skills.map((sk, sIdx) => (
                                                  <span
                                                    key={sIdx}
                                                    className="text-[10px] font-medium bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded border border-indigo-100"
                                                  >
                                                    {sk}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                          </div>

                                          {/* Action Buttons for Accept / Reject */}
                                          <div className="flex items-center gap-2 flex-shrink-0">
                                            {app.status === 'pending' ? (
                                              <>
                                                <button
                                                  onClick={() => handleUpdateApplicationStatus(rec.id, app.id, 'accepted')}
                                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-lg transition-colors shadow-sm"
                                                >
                                                  <Check className="w-3.5 h-3.5" />
                                                  <span>Accept</span>
                                                </button>
                                                <button
                                                  onClick={() => handleUpdateApplicationStatus(rec.id, app.id, 'rejected')}
                                                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 transition-colors"
                                                >
                                                  <X className="w-3.5 h-3.5" />
                                                  <span>Reject</span>
                                                </button>
                                              </>
                                            ) : (
                                              <Badge
                                                variant={app.status === 'accepted' ? 'emerald' : 'rose'}
                                                size="sm"
                                              >
                                                {app.status.toUpperCase()}
                                              </Badge>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-xs text-slate-500 py-3 text-center">
                                      No applications received yet for this position.
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                        No recruitment openings posted for this team yet. Click "Post Opening" above.
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon={Users}
                title="You haven't created any teams yet"
                description="Become a team leader! Register your hackathon team and post openings for teammates."
                action={
                  <button
                    onClick={() => setIsCreateTeamOpen(true)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                  >
                    Create Your First Team
                  </button>
                }
              />
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: RECEIVED INQUIRIES (Contact Leader View) */}
        {/* ======================================================== */}
        {activeTab === 'messages' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">In-App Inquiries Received</h2>
              <p className="text-xs text-slate-500">
                Direct messages from students interested in your hackathon projects.
              </p>
            </div>

            {receivedMessages.length > 0 ? (
              <div className="space-y-3">
                {receivedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{msg.sender_name}</span>
                        <span className="text-xs text-slate-500">({msg.sender_college})</span>
                        <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                          For Team: {msg.team_name}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(msg.created_at).toLocaleString()}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-800">
                      Subject: {msg.subject}
                    </h4>

                    <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      {msg.message}
                    </p>

                    <div className="text-[11px] text-slate-400 pt-1">
                      Sender Email: <span className="text-slate-700 font-medium">{msg.sender_email}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Mail}
                title="No contact messages received yet"
                description="When students browse your team details and send questions, their messages will appear here."
              />
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: EDIT PROFILE & SKILLS */}
        {/* ======================================================== */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-1">Edit Student Profile</h2>
            <p className="text-xs text-slate-500 mb-6">
              Update your college, bio, GitHub link, and technical skills so teams can find you.
            </p>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  College / Institute
                </label>
                <input
                  type="text"
                  value={profileForm.college}
                  onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Technical Skills (Comma Separated)
                </label>
                <input
                  type="text"
                  value={profileForm.skills}
                  onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                  placeholder="React, Node.js, Express, MySQL, Tailwind CSS"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  GitHub Profile URL
                </label>
                <input
                  type="url"
                  value={profileForm.github_url}
                  onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })}
                  placeholder="https://github.com/your-username"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Short Bio
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 rounded-lg transition-colors shadow-sm"
                >
                  {profileSaving ? 'Saving Changes...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Create Team Modal */}
      {isCreateTeamOpen && (
        <CreateTeamModal
          isOpen={isCreateTeamOpen}
          onClose={() => setIsCreateTeamOpen(false)}
          onSuccess={(newTeam) => {
            setActionMessage(`Team "${newTeam.team_name}" created successfully!`);
            loadDashboardData();
            setActiveTab('teams');
          }}
        />
      )}

      {/* Create Recruitment Modal */}
      {isCreateRecruitmentOpen && (
        <CreateRecruitmentModal
          teams={teamsLed}
          defaultTeamId={selectedTeamForRecruitment}
          isOpen={isCreateRecruitmentOpen}
          onClose={() => setIsCreateRecruitmentOpen(false)}
          onSuccess={(newRec) => {
            setActionMessage(`Recruitment opening published for "${newRec.position_title}".`);
            loadDashboardData();
            setActiveTab('teams');
          }}
        />
      )}
    </div>
  );
}
