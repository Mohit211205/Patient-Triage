import React from 'react';
import {
  X,
  ShieldAlert,
  Activity,
  Heart,
  Wind,
  TrendingDown,
  AlertTriangle,
  FileText,
  UserCheck,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  Brain
} from 'lucide-react';
import { Patient } from '../types';

interface ExplainabilityDrawerProps {
  patient: Patient | null;
  onClose: () => void;
  onOpenClinicianAction: (patient: Patient) => void;
}

export const ExplainabilityDrawer: React.FC<ExplainabilityDrawerProps> = ({
  patient,
  onClose,
  onOpenClinicianAction,
}) => {
  if (!patient) return null;

  const evalData = patient.triageEvaluation;
  const vitals = patient.currentVitals;
  const components = evalData.riskComponents;
  const totalScore = evalData.compositeRiskScore;

  // Percentage calculations for feature attribution
  const pctPhysio = Math.round((components.physiologicalInstability / Math.max(1, totalScore)) * 100);
  const pctSymptom = Math.round((components.chiefComplaintRedFlags / Math.max(1, totalScore)) * 100);
  const pctAge = Math.round((components.ageAndComorbidities / Math.max(1, totalScore)) * 100);
  const pctVelocity = Math.round((components.vitalVelocityDeterioration / Math.max(1, totalScore)) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 shadow-2xl h-full flex flex-col overflow-y-auto">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-900/90 sticky top-0 z-10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-cyan-950 border border-cyan-700/60 flex items-center justify-center text-cyan-400">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Clinical Explainability Rationale
                </h3>
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  PatientTriage.ai
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Transparent factor attribution for {patient.name} ({patient.id})
              </p>
            </div>
          </div>

          <button
            id="close-explain-drawer-btn"
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-6 flex-1">
          {/* Top Urgency Summary Banner */}
          <div
            className={`p-4 rounded-xl border ${
              evalData.esiLevel === 1
                ? 'bg-rose-950/40 border-rose-600/60 shadow-lg shadow-rose-950/40'
                : evalData.esiLevel === 2
                ? 'bg-orange-950/40 border-orange-600/60'
                : 'bg-slate-950 border-slate-800'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold uppercase tracking-wide ${
                      evalData.esiLevel === 1
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-orange-600 text-white'
                    }`}
                  >
                    ESI Level {evalData.esiLevel} · {evalData.urgencyCategory}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Priority Rank #{patient.currentRank}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-100 mt-2">
                  AI Clinical Routing Recommendation:
                </h4>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {evalData.actionRecommendation}
                </p>
              </div>

              <div className="text-right">
                <div className="text-2xl font-black font-mono text-cyan-400">
                  {evalData.compositeRiskScore}
                  <span className="text-xs text-slate-400 font-normal">/100</span>
                </div>
                <div className="text-[11px] text-slate-400">Composite Risk</div>
              </div>
            </div>
          </div>

          {/* Feature Attribution (SHAP-Style Factor Decomposition) */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-cyan-400" />
                <h4 className="text-sm font-bold text-white">
                  Why was this patient prioritized higher?
                </h4>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Mathematical Attribution</span>
            </div>
            <p className="text-xs text-slate-400">
              The AI model weights multi-modal inputs. The breakdown below shows the exact point contributions driving the risk score:
            </p>

            <div className="space-y-3 pt-2">
              {/* 1. Physiological Instability */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium flex items-center space-x-1.5">
                    <Activity className="h-3.5 w-3.5 text-rose-400" />
                    <span>Physiological Instability (NEWS2 Score: {evalData.news2Score})</span>
                  </span>
                  <span className="font-mono font-bold text-rose-400">
                    +{components.physiologicalInstability} pts ({pctPhysio}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (components.physiologicalInstability / 45) * 100)}%` }}
                  />
                </div>
              </div>

              {/* 2. Chief Complaint */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium flex items-center space-x-1.5">
                    <Heart className="h-3.5 w-3.5 text-orange-400" />
                    <span>Chief Complaint (Chest Pain / Dyspnea Red Flag)</span>
                  </span>
                  <span className="font-mono font-bold text-orange-400">
                    +{components.chiefComplaintRedFlags} pts ({pctSymptom}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (components.chiefComplaintRedFlags / 25) * 100)}%` }}
                  />
                </div>
              </div>

              {/* 3. Vital Velocity / Trend */}
              {components.vitalVelocityDeterioration > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 font-medium flex items-center space-x-1.5">
                      <TrendingDown className="h-3.5 w-3.5 text-amber-400" />
                      <span>Vital Velocity (Rate of Deterioration ΔRisk/Δt)</span>
                    </span>
                    <span className="font-mono font-bold text-amber-400">
                      +{components.vitalVelocityDeterioration} pts ({pctVelocity}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (components.vitalVelocityDeterioration / 15) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* 4. Age & Comorbidity */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium flex items-center space-x-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Age ({patient.age}y) & Comorbidity Multiplier (CAD, DM-2)</span>
                  </span>
                  <span className="font-mono font-bold text-indigo-400">
                    +{components.ageAndComorbidities} pts ({pctAge}%)
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (components.ageAndComorbidities / 18) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Continuous Telemetry History Timeline */}
          {patient.vitalsHistory.length > 0 && (
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-cyan-400" />
                  <h4 className="text-sm font-bold text-white">
                    Vital Signs Trajectory (0m → Current)
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Dynamic Trend</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px]">
                      <th className="py-2">Time</th>
                      <th className="py-2">SpO₂</th>
                      <th className="py-2">Blood Pressure</th>
                      <th className="py-2">Heart Rate</th>
                      <th className="py-2">Resp Rate</th>
                      <th className="py-2">AVPU</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {patient.vitalsHistory.map((h, i) => (
                      <tr
                        key={i}
                        className={h.oxygenSaturation < 90 || h.systolicBp < 90 ? 'text-rose-300 font-bold bg-rose-950/20' : 'text-slate-300'}
                      >
                        <td className="py-2 text-cyan-400">+{h.minute}m</td>
                        <td className="py-2">{h.oxygenSaturation.toFixed(1)}%</td>
                        <td className="py-2">{h.systolicBp}/{h.diastolicBp}</td>
                        <td className="py-2">{h.heartRate} bpm</td>
                        <td className="py-2">{h.respiratoryRate}/m</td>
                        <td className="py-2">{h.consciousnessLevel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Itemized NEWS2 Subcomponent Matrix */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center space-x-2">
              <FileText className="h-4 w-4 text-cyan-400" />
              <span>Standardized NEWS2 Matrix Sub-Scores</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Respiration Rate</span>
                <span className="font-bold text-slate-200">{vitals.respiratoryRate} bpm</span>
                <span className="text-[10px] text-cyan-400 block font-mono">+{evalData.news2Breakdown.respirationRate} pts</span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">SpO₂ Oxygen</span>
                <span className="font-bold text-slate-200">{vitals.oxygenSaturation.toFixed(1)}%</span>
                <span className={`text-[10px] block font-mono ${evalData.news2Breakdown.oxygenSaturation > 0 ? 'text-rose-400 font-bold' : 'text-cyan-400'}`}>
                  +{evalData.news2Breakdown.oxygenSaturation} pts
                </span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Systolic BP</span>
                <span className="font-bold text-slate-200">{vitals.systolicBp} mmHg</span>
                <span className={`text-[10px] block font-mono ${evalData.news2Breakdown.systolicBp > 0 ? 'text-rose-400 font-bold' : 'text-cyan-400'}`}>
                  +{evalData.news2Breakdown.systolicBp} pts
                </span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Heart Rate</span>
                <span className="font-bold text-slate-200">{vitals.heartRate} bpm</span>
                <span className="text-[10px] text-cyan-400 block font-mono">+{evalData.news2Breakdown.heartRate} pts</span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Consciousness</span>
                <span className="font-bold text-slate-200">{vitals.consciousnessLevel}</span>
                <span className="text-[10px] text-cyan-400 block font-mono">+{evalData.news2Breakdown.consciousness} pts</span>
              </div>
              <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px]">Supplemental O₂</span>
                <span className="font-bold text-slate-200">{vitals.supplementalOxygen ? 'Yes' : 'No'}</span>
                <span className="text-[10px] text-cyan-400 block font-mono">+{evalData.news2Breakdown.supplementalO2} pts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="text-xs text-slate-400">
            Human-in-the-Loop required for final bed disposition.
          </div>
          <button
            id="proceed-clinician-action-btn"
            onClick={() => {
              onClose();
              onOpenClinicianAction(patient);
            }}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-600/30 transition-all"
          >
            <span>Proceed to Clinician Decision</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
