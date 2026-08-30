import React from 'react';
import {
  Presentation,
  ShieldCheck,
  Zap,
  Activity,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  Clock,
  Users,
  Brain,
  ArrowDown,
  Layers,
  Sparkles
} from 'lucide-react';

export const PitchDeckView: React.FC = () => {
  return (
    <div className="space-y-8 max-w-5xl mx-auto py-2">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-950 via-slate-900 to-slate-950 border border-purple-900/60 p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-900/80 border border-purple-700/70 text-purple-200 text-xs font-bold mb-3 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span>Accenture Innovation Challenge 2026</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
            PatientTriage.ai
            <span className="block text-lg sm:text-xl font-medium text-purple-300/90 mt-1">
              An AI-Powered Dynamic Emergency Triage Copilot
            </span>
          </h1>
          <p className="text-sm text-slate-300 mt-3 leading-relaxed">
            Transforming emergency triage from a static, one-time snapshot into an explainable, 
            continuously updated decision-support process — eliminating silent deterioration in crowded waiting rooms.
          </p>

          {/* Team Credits */}
          <div className="mt-5 pt-5 border-t border-purple-800/40 flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-purple-900 text-purple-200 font-bold">Team GEEKEN</span>
            </div>
            <div className="text-slate-300">
              <strong className="text-white">Janhavi Hatekar</strong> (IIT Mandi, Engineering Physics '28)
            </div>
            <span className="text-slate-400">·</span>
            <div className="text-slate-300">
              <strong className="text-white">Mohit Attri</strong> (IIT Mandi, Bioengineering '28)
            </div>
          </div>
        </div>
      </div>

      {/* 4 Punchy Pitch Deck Flow Bullet Points */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 rounded-full bg-purple-400"></div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Pitch Deck Flow · 4 Core Value Pillars
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Bullet 1 */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition-all shadow-lg space-y-2.5">
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-xl bg-rose-950 border border-rose-800/80 flex items-center justify-center text-rose-400 font-black">
                1
              </div>
              <h3 className="text-sm font-bold text-white">
                Eliminating the "One-Time Snapshot" Blindspot
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Traditional emergency triage assesses patients only upon initial physical arrival. When patient surges cause 2+ hour waiting times, subtle hemodynamic deteriorations go undetected. <strong>PatientTriage.ai converts triage into an active, continuous background monitoring loop.</strong>
            </p>
          </div>

          {/* Bullet 2 */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition-all shadow-lg space-y-2.5">
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-xl bg-orange-950 border border-orange-800/80 flex items-center justify-center text-orange-400 font-black">
                2
              </div>
              <h3 className="text-sm font-bold text-white">
                Drastic Reduction in Manual Mis-Prioritization
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Triage nurses face overwhelming cognitive overload and incomplete information under severe time pressure. By combining <strong>NEWS2 physiological scoring, chief complaint red flags, age vulnerability, and rate of vital deterioration (ΔRisk/Δt)</strong>, the engine surfaces hidden high-risk cases automatically.
            </p>
          </div>

          {/* Bullet 3 */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition-all shadow-lg space-y-2.5">
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-xl bg-cyan-950 border border-cyan-800/80 flex items-center justify-center text-cyan-400 font-black">
                3
              </div>
              <h3 className="text-sm font-bold text-white">
                Full Explainability Over "Black-Box" AI
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Clinicians will not trust opaque neural predictions in life-or-death settings. Our <strong>Explainability API serves transparent mathematical factor attributions</strong>, showing nurses exactly why a patient moved up (e.g. <em>Hypoxia +35%, Hypotension +30%, Age +15%</em>).
            </p>
          </div>

          {/* Bullet 4 */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 transition-all shadow-lg space-y-2.5">
            <div className="flex items-center space-x-3">
              <div className="h-9 w-9 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-purple-400 font-black">
                4
              </div>
              <h3 className="text-sm font-bold text-white">
                Human-in-the-Loop Clinical Authority
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong>The AI never replaces medical judgment; it acts as a tireless second set of eyes.</strong> The copilot recommends prioritization and suggested bed routing, but the attending clinician retains 100% final authorization and override power.
            </p>
          </div>
        </div>
      </div>

      {/* Problem vs Solution Architectural Comparison */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 rounded-full bg-cyan-400"></div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Problem Flow vs. PatientTriage.ai Copilot Architecture
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Legacy Problem Flow */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-rose-900/50 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-rose-900/40">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-rose-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                  Current Broken ED Reality
                </span>
              </div>
              <span className="text-[10px] text-rose-400 font-mono">Static Model</span>
            </div>

            <div className="space-y-2 text-xs font-mono text-center">
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                PATIENT SURGE & OVERCROWDED ED
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-rose-400" />
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                LIMITED INFORMATION AT ARRIVAL
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-rose-400" />
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                EXTREME TIME PRESSURE ON NURSES
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-rose-400" />
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-slate-300">
                MANUAL ONE-TIME TRIAGE SNAPSHOT
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-rose-500" />
              <div className="bg-rose-950/80 p-3 rounded-lg border border-rose-700 text-rose-200 font-bold">
                ⚠️ SILENT DETERIORATION & MIS-PRIORITIZATION RISK
              </div>
            </div>
          </div>

          {/* PatientTriage.ai Solution Architecture */}
          <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-800/60 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-cyan-800/40">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  PatientTriage.ai Dynamic Workflow
                </span>
              </div>
              <span className="text-[10px] text-cyan-400 font-mono">HITL Copilot</span>
            </div>

            <div className="space-y-2 text-xs font-mono text-center">
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-slate-300">
                PATIENT ARRIVES (Symptoms + Vitals + History)
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-cyan-400" />
              <div className="bg-gradient-to-r from-cyan-950 to-purple-950 p-2.5 rounded-lg border border-cyan-600 text-white font-bold">
                PATIENTTRIAGE.AI DYNAMIC ENGINE
              </div>
              <div className="grid grid-cols-3 gap-1 pt-1">
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800 text-cyan-300 text-[10px] font-bold">
                  PRIORITIZE
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800 text-purple-300 text-[10px] font-bold">
                  EXPLAIN
                </div>
                <div className="bg-slate-900 p-1.5 rounded border border-slate-800 text-rose-300 text-[10px] font-bold">
                  REASSESS
                </div>
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-cyan-400" />
              <div className="bg-slate-900 p-2 rounded-lg border border-slate-800 text-slate-300">
                CLINICIAN REVIEW & AUDIT CONSOLE
              </div>
              <ArrowDown className="h-4 w-4 mx-auto text-emerald-400" />
              <div className="bg-emerald-950/80 p-3 rounded-lg border border-emerald-600 text-emerald-200 font-bold">
                ✅ TIMELY INTERVENTION & OPTIMIZED BED DISPOSITION
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
