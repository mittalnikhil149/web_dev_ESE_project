import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, Users, Trophy, Sparkles, ArrowRight, CheckCircle2, 
  Code2, Palette, Database, Rocket, ShieldCheck, HelpCircle 
} from 'lucide-react';
import { recruitmentService } from '../services/api';
import RecruitmentCard from '../components/RecruitmentCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [featuredRecruitments, setFeaturedRecruitments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await recruitmentService.getAllRecruitments({ status: 'open' });
        if (res.success && res.recruitments) {
          // Take top 3 for featured section
          setFeaturedRecruitments(res.recruitments.slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching featured recruitments:', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const popularSkills = ['React', 'Node.js', 'Python', 'Figma', 'Tailwind CSS', 'MySQL', 'Flutter'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 pt-16 pb-20 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          {/* Badge pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-100/80 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Built by Students for Student Hackathons</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight mb-5">
            Find Your Perfect <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
              Hackathon Team
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            Missing a React developer, backend architect, or UI/UX designer for your next hackathon? 
            HackMate helps college students discover projects, publish openings, and form winning squads.
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto mb-6 bg-white p-2 rounded-2xl shadow-md border border-slate-200 flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="flex items-center flex-1 w-full px-3 gap-2">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by hackathon, project, or skill (e.g. React, Smart India)..."
                className="w-full py-2 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 flex-shrink-0"
            >
              <span>Explore Teams</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Popular Skill Tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-400">Popular skills:</span>
            {popularSkills.map((skill) => (
              <button
                key={skill}
                onClick={() => navigate(`/explore?skill=${encodeURIComponent(skill)}`)}
                className="px-2.5 py-1 rounded-full bg-white hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
              >
                {skill}
              </button>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explore"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all"
            >
              Browse All Openings
            </Link>
            {!isAuthenticated ? (
              <Link
                to="/signup"
                className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl shadow-sm transition-all"
              >
                Create Student Account
              </Link>
            ) : (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl shadow-sm transition-all"
              >
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 2. Featured Recruitment Posts */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
              <Trophy className="w-4 h-4" />
              <span>Live Opportunities</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Team Openings
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Teams actively recruiting members for upcoming hackathons.
            </p>
          </div>

          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 group"
          >
            <span>View all openings</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Fetching featured openings from MySQL..." />
        ) : featuredRecruitments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredRecruitments.map((rec) => (
              <RecruitmentCard key={rec.id} recruitment={rec} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200 p-6">
            <p className="text-sm text-slate-500">No open recruitment posts found right now.</p>
            <Link to="/explore" className="text-sm font-semibold text-indigo-600 hover:underline mt-2 inline-block">
              Browse all teams
            </Link>
          </div>
        )}
      </section>

      {/* 3. How It Works Section */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
              Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              How HackMate Works
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              A straightforward three-step process to form balanced teams and eliminate hackathon recruitment friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold text-base flex items-center justify-center mb-4 shadow-sm">
                1
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Create Profile & Showcase Skills
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign up with your college and primary tech stack (React, Node.js, Python, Figma). 
                Keep your portfolio and GitHub profile ready for prospective team leaders.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold text-base flex items-center justify-center mb-4 shadow-sm">
                2
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Explore Openings or Post a Team
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Browse hackathon project ideas by role, required tech stack, or deadline. 
                Already have an idea? Create a team and post targeted vacancies for missing members.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-bold text-base flex items-center justify-center mb-4 shadow-sm">
                3
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">
                Send Request & Team Up to Win
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Apply with a quick introduction pitch. Team leaders review applicant profiles 
                and approve requests directly from their dashboard with transactional safety.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Core Features Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Engineered for Real Student Needs
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            Practical tools designed for genuine student hackathon workflows without unnecessary bloat.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Skill-Based Matching</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Filter openings by specific technologies (e.g., React, Express, MySQL, OpenCV) to find projects aligned with your strengths.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Transactional Safety</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              MySQL database transactions guarantee vacancy counts are decremented atomically, preventing over-acceptance.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Single Account Roles</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Any student can be both an applicant and a team leader without cumbersome account switching.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Rocket className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">In-App Inquiry</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Send questions directly to team leaders without exposing private contact info before formal confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Bottom Call to Action */}
      <section className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white py-14">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Ready to Build Your Winning Hackathon Team?
          </h2>
          <p className="text-sm text-indigo-100 max-w-xl mx-auto">
            Join other ambitious students, discover exciting problem statements, and bring your ideas to life.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              to="/signup"
              className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 shadow transition-colors"
            >
              Get Started Free
            </Link>
            <Link
              to="/explore"
              className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-indigo-800/80 hover:bg-indigo-800 text-white border border-indigo-500 transition-colors"
            >
              Explore Openings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
