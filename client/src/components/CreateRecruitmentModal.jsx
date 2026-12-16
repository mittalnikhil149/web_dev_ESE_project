import React, { useState } from 'react';
import { X, Send, AlertCircle, Briefcase } from 'lucide-react';
import { recruitmentService } from '../services/api';

export default function CreateRecruitmentModal({ teams = [], isOpen, onClose, onSuccess, defaultTeamId = null }) {
  const [formData, setFormData] = useState({
    team_id: defaultTeamId || (teams.length > 0 ? teams[0].id : ''),
    position_title: '',
    required_skills: '',
    openings: 1,
    deadline: '',
    description: '',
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

    if (!formData.team_id) {
      setError('Please select a team for this recruitment opening.');
      return;
    }
    if (formData.position_title.trim().length < 2) {
      setError('Position title is required.');
      return;
    }
    if (formData.required_skills.trim().length < 2) {
      setError('Required skills are required (e.g. React, Node.js).');
      return;
    }
    if (!formData.deadline) {
      setError('Please set an application deadline.');
      return;
    }
    if (formData.description.trim().length < 10) {
      setError('Role description must be at least 10 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await recruitmentService.createRecruitment(formData);
      if (res.success) {
        if (onSuccess) onSuccess(res.recruitment);
        onClose();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to post opening.';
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
          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-1">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Recruitment Opening</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Post a Teammate Opening</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Define the role, required skills, and deadline for students to apply.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Your Team <span className="text-rose-500">*</span>
            </label>
            <select
              name="team_id"
              value={formData.team_id}
              onChange={handleChange}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
              required
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.team_name} — {t.project_title} ({t.hackathon_name})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Position Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="position_title"
                value={formData.position_title}
                onChange={handleChange}
                placeholder="e.g. React Frontend Developer"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vacancies / Openings <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="5"
                name="openings"
                value={formData.openings}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Required Technical Skills <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="required_skills"
                value={formData.required_skills}
                onChange={handleChange}
                placeholder="e.g. React, Tailwind CSS, REST APIs"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
              <span className="text-[11px] text-slate-400">Separate skills with commas</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Application Deadline <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Role Description & Key Deliverables <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Outline what this teammate will build during the hackathon (e.g. developing live telemetry charts, integrating map APIs)..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              required
            />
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
                <>Publishing...</>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish Opening</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
