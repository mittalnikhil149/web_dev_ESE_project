import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, RotateCcw, AlertCircle, Compass, Users } from 'lucide-react';
import { recruitmentService } from '../services/api';
import RecruitmentCard from '../components/RecruitmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function ExploreTeams() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter states initialized from URL query params
  const [keyword, setKeyword] = useState(searchParams.get('search') || '');
  const [selectedRole, setSelectedRole] = useState(searchParams.get('role') || 'all');
  const [selectedSkill, setSelectedSkill] = useState(searchParams.get('skill') || 'all');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || 'open');

  const [recruitments, setRecruitments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const roleOptions = [
    { label: 'All Roles', value: 'all' },
    { label: 'Frontend Developer', value: 'Frontend' },
    { label: 'Backend Developer', value: 'Backend' },
    { label: 'Full Stack Developer', value: 'Full Stack' },
    { label: 'UI/UX Designer', value: 'UI/UX' },
    { label: 'AI/ML Specialist', value: 'Python' },
    { label: 'Mobile Developer', value: 'Mobile' },
  ];

  const skillOptions = [
    { label: 'All Skills', value: 'all' },
    { label: 'React', value: 'React' },
    { label: 'Node.js', value: 'Node.js' },
    { label: 'Express', value: 'Express' },
    { label: 'Python', value: 'Python' },
    { label: 'Figma', value: 'Figma' },
    { label: 'Tailwind CSS', value: 'Tailwind' },
    { label: 'MySQL', value: 'MySQL' },
    { label: 'Flutter', value: 'Flutter' },
  ];

  // Fetch recruitments based on filters
  const fetchRecruitments = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (keyword.trim()) params.search = keyword.trim();
      if (selectedRole !== 'all') params.role = selectedRole;
      if (selectedSkill !== 'all') params.skill = selectedSkill;
      if (selectedStatus !== 'all') params.status = selectedStatus;

      const res = await recruitmentService.getAllRecruitments(params);
      if (res.success) {
        setRecruitments(res.recruitments || []);
      }
    } catch (err) {
      console.error('Error loading recruitments:', err);
      setError('Failed to fetch recruitment posts from the database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruitments();
  }, [selectedRole, selectedSkill, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    // Update URL query parameters
    const newParams = {};
    if (keyword.trim()) newParams.search = keyword.trim();
    if (selectedRole !== 'all') newParams.role = selectedRole;
    if (selectedSkill !== 'all') newParams.skill = selectedSkill;
    if (selectedStatus !== 'all') newParams.status = selectedStatus;
    setSearchParams(newParams);

    fetchRecruitments();
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedRole('all');
    setSelectedSkill('all');
    setSelectedStatus('open');
    setSearchParams({});
    fetchRecruitments();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4" />
            <span>Opportunities Hub</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            Explore Hackathon Openings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover active teams looking for specific skill sets and submit your join application.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-8 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by role, project title, hackathon name, or skill..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
            </button>
          </form>

          {/* Filter Dropdowns & Pills */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {/* Role Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500">Role:</span>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {roleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skill Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500">Skill:</span>
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {skillOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="open">Open Positions Only</option>
                  <option value="closed">Closed Positions</option>
                  <option value="all">All Statuses</option>
                </select>
              </div>
            </div>

            {/* Reset Filters */}
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs font-medium text-slate-500">
            Showing <strong className="text-slate-800 font-semibold">{recruitments.length}</strong> recruitment openings
          </p>
        </div>

        {/* Content States */}
        {loading ? (
          <LoadingSpinner text="Searching database for hackathon openings..." />
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-6 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-xs">{error}</p>
            </div>
            <button
              onClick={fetchRecruitments}
              className="text-xs font-semibold px-3 py-1.5 bg-rose-600 text-white rounded-lg hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        ) : recruitments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recruitments.map((recruitment) => (
              <RecruitmentCard key={recruitment.id} recruitment={recruitment} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No recruitment openings match your filters"
            description="Try clearing your search query or selecting a different skill or role."
            action={
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
              >
                Clear all filters
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}
