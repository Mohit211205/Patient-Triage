import React from 'react';
import { Play, Pause, RotateCcw, Zap, Clock, AlertOctagon, TrendingDown, BellRing } from 'lucide-react';

interface SimulationControlsProps {
  minute: number;
  setMinute: (m: number) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  onTrigger25MinScenario: () => void;
  onReset: () => void;
  hasDecompensated: boolean;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  minute,
  setMinute,
  isPlaying,
  setIsPlaying,
  onTrigger25MinScenario,
  onReset,
  hasDecompensated,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
      {/* Top Bar: Title & Primary Scenario Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Emergency Department Dynamic Patient Feed Simulator
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Simulates continuous vital sign ingestion & automated priority queue re-ranking.
          </p>
        </div>

        {/* Highlighted Hackathon Scenario Trigger */}
        <div className="flex items-center space-x-2">
          <button
            id="trigger-25min-decomp-btn"
            onClick={onTrigger25MinScenario}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg ${
              hasDecompensated
                ? 'bg-rose-600/20 text-rose-300 border border-rose-500/50 hover:bg-rose-600/30'
                : 'bg-gradient-to-r from-amber-500 to-rose-600 text-white hover:from-amber-600 hover:to-rose-700 shadow-rose-900/30 hover:scale-[1.02]'
            }`}
          >
            <Zap className="h-4 w-4 animate-bounce text-amber-200" />
            <span>⚡ Jump to T=25m Deterioration (67yo Chest Pain)</span>
          </button>
        </div>
      </div>

      {/* Interactive Timeline Scrubber */}
      <div className="bg-slate-950/70 p-3.5 rounded-xl border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-slate-300 font-medium">
            <Clock className="h-4 w-4 text-cyan-400" />
            <span>Simulated ED Wait Time:</span>
            <span className="font-mono font-bold text-sm text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {minute} min
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              id="sim-play-pause-btn"
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isPlaying
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                  : 'bg-cyan-600 text-white hover:bg-cyan-500 shadow-md shadow-cyan-600/20'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              <span>{isPlaying ? 'Pause Auto-Feed' : 'Live Auto-Stream'}</span>
            </button>

            <button
              id="sim-reset-btn"
              onClick={onReset}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800"
              title="Reset Simulation to T=0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Range Slider */}
        <div className="relative pt-1">
          <input
            id="simulation-time-slider"
            type="range"
            min="0"
            max="30"
            step="1"
            value={minute}
            onChange={(e) => setMinute(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
          />
          <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
            <span>0m (Arrival)</span>
            <span className="text-slate-400">10m (Stable)</span>
            <span className="text-amber-400 font-bold">20m (Onset)</span>
            <span className="text-rose-400 font-bold">25m (Shock & Hypoxia ⚠️)</span>
            <span>30m</span>
          </div>
        </div>
      </div>

      {/* Dynamic Condition Alert Banner */}
      {hasDecompensated && (
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-rose-950/80 to-slate-900 border border-rose-600/60 shadow-lg shadow-rose-950/40 flex items-start space-x-3">
          <div className="h-8 w-8 rounded-lg bg-rose-600/30 flex items-center justify-center flex-shrink-0 text-rose-400 ring-1 ring-rose-500/50">
            <BellRing className="h-5 w-5 animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-rose-600 text-white tracking-wider">
                CRITICAL REASSESSMENT TRIGGER
              </span>
              <span className="text-xs font-semibold text-rose-200">
                Patient PT-8492 (Arthur Jenkins, 67yo)
              </span>
            </div>
            <p className="text-xs text-rose-300/90 mt-1 leading-relaxed">
              <strong>Telemetry Alert at T = {minute}m:</strong> Acute SpO2 collapse to <strong>86.5%</strong> and Blood Pressure crash to <strong>86/52 mmHg</strong>. 
              Priority Queue automatically surged patient from <strong>Rank #2 to Rank #1</strong> with immediate <strong>ESI Level 1 Resuscitation Recommendation</strong>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
