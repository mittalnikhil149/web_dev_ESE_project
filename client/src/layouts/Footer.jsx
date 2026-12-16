import React from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import GithubIcon from '../components/GithubIcon';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-10">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-slate-900 tracking-tight">
                Hack<span className="text-indigo-600">Mate</span>
              </span>
            </Link>
            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              The collaborative recruitment platform for hackathon teams. 
              Connect with talented developers, designers, and innovators to turn ambitious project ideas into reality.
            </p>
          </div>

          {/* Explore Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link to="/explore" className="hover:text-indigo-600 transition-colors">
                  Browse Teams
                </Link>
              </li>
              <li>
                <Link to="/explore?status=open" className="hover:text-indigo-600 transition-colors">
                  Open Positions
                </Link>
              </li>
              <li>
                <Link to="/explore?role=Frontend" className="hover:text-indigo-600 transition-colors">
                  Frontend Roles
                </Link>
              </li>
              <li>
                <Link to="/explore?role=Backend" className="hover:text-indigo-600 transition-colors">
                  Backend Roles
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/dashboard?tab=teams" className="hover:text-indigo-600 transition-colors">
                  Create a Team
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-indigo-600 transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-indigo-600 transition-colors">
                  Get Started Free
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources & Community */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Community
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>
                <a href="#guidelines" className="hover:text-indigo-600 transition-colors">
                  Guidelines
                </a>
              </li>
              <li>
                <a href="#privacy" className="hover:text-indigo-600 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" className="hover:text-indigo-600 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-indigo-600 transition-colors">
                  Help & Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Professional Bottom Bar */}
        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
          <p>
            &copy; {new Date().getFullYear()} HackMate. All rights reserved.
          </p>
          <div className="flex items-center space-x-6">
            <a href="#privacy" className="hover:text-slate-600 transition-colors">
              Privacy
            </a>
            <a href="#terms" className="hover:text-slate-600 transition-colors">
              Terms
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-slate-700 transition-colors flex items-center gap-1.5"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
