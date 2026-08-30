import React from 'react';
import { Shield, Activity, Sparkles, Presentation, Code2, Users, AlertTriangle } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  simulatedMinute: number;
  criticalAlertCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  simulatedMinute,
  criticalAlertCount,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shadow-xl backdrop-blur-md bg-slate-900/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Identity */}
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/30">
              <Activity className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
                  PatientTriage.ai
                </span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800/80">
                  Dynamic Copilot
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Team <strong className="text-purple-400">GEEKEN</strong> · Accenture Innovation Challenge 2026
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              id="nav-triage-board-btn"
              onClick={() => setActiveTab('triage-board')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'triage-board'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Activity className="h-4 w-4" />
              <span>Live Triage Board</span>
              {criticalAlertCount > 0 && (
                <span className="h-5 px-1.5 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold animate-pulse">
                  {criticalAlertCount}
                </span>
              )}
            </button>

            <button
              id="nav-pitch-deck-btn"
              onClick={() => setActiveTab('pitch-deck')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'pitch-deck'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Presentation className="h-4 w-4" />
              <span>Pitch Deck & Flow</span>
            </button>

            <button
              id="nav-codebase-viewer-btn"
              onClick={() => setActiveTab('codebase-viewer')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'codebase-viewer'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <Code2 className="h-4 w-4" />
              <span>Python Codebase</span>
            </button>
          </nav>

          {/* Right Live Simulation Stats */}
          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs text-slate-400">ED Sim Time:</span>
              <span className="text-xs font-mono font-bold text-cyan-400">
                +T+{simulatedMinute}m
              </span>
            </div>

            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-purple-950/40 border border-purple-800/50 text-purple-300 text-xs font-medium">
              <Shield className="h-3.5 w-3.5 text-purple-400" />
              <span>Human-in-the-Loop</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
