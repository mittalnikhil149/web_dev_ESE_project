import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Calendar, Trophy, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import Badge from './Badge';

export default function RecruitmentCard({ recruitment }) {
  const {
    id,
    team_id,
    position_title,
    required_skills,
    openings,
    deadline,
    description,
    status,
    team_name,
    hackathon_name,
    project_title,
    leader_name,
    current_member_count,
    max_members,
  } = recruitment;

  const isOpen = status === 'open';
  
  // Format deadline date
  const formattedDeadline = deadline
    ? new Date(deadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No deadline';

  // Parse skills string to array
  const skillsArray = required_skills
    ? required_skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm card-hover flex flex-col justify-between h-full">
      <div>
        {/* Top Header: Hackathon & Status */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50/80 px-2.5 py-1 rounded-md border border-indigo-100 max-w-[70%] truncate">
            <Trophy className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{hackathon_name}</span>
          </div>

          <Badge variant={isOpen ? 'emerald' : 'slate'} size="xs">
            {isOpen ? (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Open ({openings} {openings === 1 ? 'spot' : 'spots'})
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <XCircle className="w-3 h-3 text-slate-400" />
                Closed
              </span>
            )}
          </Badge>
        </div>

        {/* Position Title */}
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1 mb-1">
          {position_title}
        </h3>

        {/* Team & Project */}
        <div className="text-xs text-slate-500 mb-3 space-y-0.5">
          <p className="font-medium text-slate-700 truncate">
            Team: <span className="text-indigo-600 font-semibold">{team_name}</span>
          </p>
          <p className="truncate italic text-slate-500">"{project_title}"</p>
        </div>

        {/* Description snippet */}
        <p className="text-sm text-slate-600 line-clamp-2 mb-4 leading-relaxed">
          {description}
        </p>

        {/* Required Skills Badges */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-1.5">
            {skillsArray.slice(0, 4).map((skill, index) => (
              <span
                key={index}
                className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200"
              >
                {skill}
              </span>
            ))}
            {skillsArray.length > 4 && (
              <span className="text-[11px] font-medium bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                +{skillsArray.length - 4} more
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Info & Action */}
      <div className="pt-3 border-t border-slate-100 mt-2">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>Apply by: <strong className="text-slate-700 font-medium">{formattedDeadline}</strong></span>
          </div>
          {max_members && (
            <div className="flex items-center gap-1" title="Current / Maximum Team Members">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{current_member_count || 1}/{max_members}</span>
            </div>
          )}
        </div>

        <Link
          to={`/teams/${team_id}`}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
        >
          <span>View Team & Opening</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
