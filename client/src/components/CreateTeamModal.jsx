import React, { useState } from 'react';
import { X, Plus, AlertCircle, Users } from 'lucide-react';
import { teamService } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CreateTeamModal({ isOpen, onClose, onSuccess }) {
  const { refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    team_name: '',
    hackathon_name: '',
    project_title: '',
    project_description: '',
    max_members: 4,
    leader_role: 'Team Leader',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.team_name.trim().length < 2) {
      setError('Team name must be at least 2 characters.');
      return;
    }
    if (formData.hackathon_name.trim().length < 2) {
      setError('Please provide the hackathon or competition name.');
      return;
    }
    if (formData.project_title.trim().length < 3) {
      setError('Project title must be at least 3 characters.');
      return;
    }
    if (formData.project_description.trim().length < 10) {
      setError('Project description must be at least 10 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await teamService.createTeam(formData);
      if (res.success) {
        await refreshUser();
        if (onSuccess) onSuccess(res.team);
        onClose();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create team.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-2xl shadow-xl max-w-xl w-full p-6 border border-slate-200 animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-4">
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            Team Formation
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Create a Hackathon Team</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Register your team, showcase your project idea, and post openings for teammates.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Team Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="team_name"
                value={formData.team_name}
                onChange={handleChange}
                placeholder="e.g. CodeCraft Innovators"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hackathon Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="hackathon_name"
                value={formData.hackathon_name}
                onChange={handleChange}
                placeholder="e.g. Smart India Hackathon 2026"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Project Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="project_title"
              value={formData.project_title}
              onChange={handleChange}
              placeholder="e.g. MedSync – Rural Emergency Telemedicine Hub"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Project Description & Goals <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              name="project_description"
              value={formData.project_description}
              onChange={handleChange}
              placeholder="Describe the problem statement, high-level architecture, and what your team plans to build..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Maximum Team Size
              </label>
              <select
                name="max_members"
                value={formData.max_members}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
              >
                {[2, 3, 4, 5, 6].map((num) => (
                  <option key={num} value={num}>
                    {num} Members
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your Role as Leader
              </label>
              <input
                type="text"
                name="leader_role"
                value={formData.leader_role}
                onChange={handleChange}
                placeholder="e.g. Team Leader & Full Stack"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 rounded-lg transition-colors shadow-sm"
            >
              {loading ? (
                <>Creating Team...</>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Team</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
