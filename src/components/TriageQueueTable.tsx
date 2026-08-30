import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Activity,
  Wind,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  Stethoscope,
  TrendingDown,
  Info
} from 'lucide-react';
import { Patient } from '../types';

interface TriageQueueTableProps {
  patients: Patient[];
  onSelectPatientForExplanation: (patient: Patient) => void;
  onOpenClinicianAction: (patient: Patient) => void;
  selectedPatientId?: string;
}

export const TriageQueueTable: React.FC<TriageQueueTableProps> = ({
  patients,
  onSelectPatientForExplanation,
  onOpenClinicianAction,
  selectedPatientId,
}) => {
  const getEsiBadge = (level: number) => {
    switch (level) {
      case 1:
        return {
          bg: 'bg-rose-500/20 border-rose-500 text-rose-300 ring-rose-500/30',
          dot: 'bg-rose-500 animate-ping',
          label: 'ESI-1: Resuscitation',
        };
      case 2:
        return {
          bg: 'bg-orange-500/20 border-orange-500 text-orange-300 ring-orange-500/30',
          dot: 'bg-orange-500',
          label: 'ESI-2: Emergent',
        };
      case 3:
        return {
          bg: 'bg-amber-500/20 border-amber-500 text-amber-300 ring-amber-500/30',
          dot: 'bg-amber-500',
          label: 'ESI-3: Urgent',
        };
      case 4:
        return {
          bg: 'bg-cyan-500/20 border-cyan-500 text-cyan-300 ring-cyan-500/30',
          dot: 'bg-cyan-500',
          label: 'ESI-4: Semi-Urgent',
        };
      default:
        return {
          bg: 'bg-slate-500/20 border-slate-500 text-slate-300 ring-slate-500/30',
          dot: 'bg-slate-400',
          label: 'ESI-5: Non-Urgent',
        };
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Table Header / Summary */}
      <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-base font-bold text-white tracking-tight">
              Dynamic AI Priority Queue
            </h3>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              {patients.length} Active Patients
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Continuously ranked by composite risk score (NEWS2 + symptoms + comorbidity + vital velocity).
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <span className="flex items-center space-x-1">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500 inline-block"></span>
            <span>ESI 1 (Critical)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-500 inline-block"></span>
            <span>ESI 2</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block"></span>
            <span>ESI 3</span>
          </span>
        </div>
      </div>

      {/* Priority Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-4">Rank</th>
              <th className="py-3 px-4">Patient Profile</th>
              <th className="py-3 px-4">Chief Complaint & History</th>
              <th className="py-3 px-4">Real-Time Vitals (Telemetry)</th>
              <th className="py-3 px-4 text-center">NEWS2 & Risk</th>
              <th className="py-3 px-4">ESI Level (AI)</th>
              <th className="py-3 px-4 text-right">Clinician Decision Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            <AnimatePresence mode="popLayout">
              {patients.map((patient) => {
                const isSelected = selectedPatientId === patient.id;
                const isArthurJenkins = patient.id === 'PT-8492';
                const isCritical = patient.triageEvaluation.esiLevel === 1;
                const esiBadge = getEsiBadge(patient.triageEvaluation.esiLevel);
                const hasClinicianApproved = patient.clinicianReview?.status === 'REVIEWED_BY_CLINICIAN';

                return (
                  <motion.tr
                    key={patient.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className={`group transition-colors ${
                      isCritical
                        ? 'bg-rose-950/30 hover:bg-rose-950/50'
                        : isSelected
                        ? 'bg-cyan-950/40 hover:bg-cyan-950/60'
                        : 'hover:bg-slate-800/40 bg-slate-900/40'
                    }`}
                  >
                    {/* Rank Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`h-9 w-9 rounded-xl flex items-center justify-center font-mono font-black text-sm shadow-md border ${
                            patient.currentRank === 1
                              ? 'bg-rose-600 border-rose-400 text-white shadow-rose-600/30 ring-2 ring-rose-400/40'
                              : patient.currentRank === 2
                              ? 'bg-orange-600/90 border-orange-400 text-white'
                              : 'bg-slate-800 border-slate-700 text-slate-300'
                          }`}
                        >
                          #{patient.currentRank}
                        </div>

                        {/* Rank delta indicator */}
                        {isArthurJenkins && patient.currentRank === 1 && (
                          <div className="flex flex-col">
                            <span className="flex items-center text-[10px] font-bold text-rose-400 bg-rose-950/90 px-1.5 py-0.5 rounded border border-rose-800 animate-pulse">
                              <Zap className="h-3 w-3 mr-0.5" /> ▲ #1 ALERT
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Patient Profile */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2.5">
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-sm text-slate-100 group-hover:text-cyan-300 transition-colors">
                              {patient.name}
                            </span>
                            {patient.isDeterioratingCase && (
                              <span className="px-1.5 py-0.2 text-[10px] font-semibold rounded bg-purple-950 text-purple-300 border border-purple-800">
                                Target Case
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                            <span>ID: <strong className="font-mono text-slate-300">{patient.id}</strong></span>
                            <span>·</span>
                            <span>{patient.age}y / {patient.gender}</span>
                            <span>·</span>
                            <span className="text-slate-400 font-mono">Wait: {patient.elapsedMinutes}m</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Chief Complaint & Medical History */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-xs text-slate-200 font-medium line-clamp-2 leading-relaxed">
                        {patient.chiefComplaint}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {patient.medicalHistory.map((hist, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 text-[10px] rounded bg-slate-800 text-slate-400 border border-slate-700/60"
                          >
                            {hist}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Telemetry Vitals */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="grid grid-cols-2 gap-1.5 text-xs font-mono">
                        {/* SpO2 */}
                        <div
                          className={`flex items-center space-x-1 px-2 py-1 rounded border ${
                            patient.currentVitals.oxygenSaturation < 90
                              ? 'bg-rose-950/80 border-rose-600 text-rose-200 font-bold animate-pulse'
                              : patient.currentVitals.oxygenSaturation < 95
                              ? 'bg-amber-950/50 border-amber-600 text-amber-300'
                              : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        >
                          <Wind className="h-3 w-3 text-cyan-400" />
                          <span>SpO₂: <strong>{patient.currentVitals.oxygenSaturation.toFixed(1)}%</strong></span>
                        </div>

                        {/* Blood Pressure */}
                        <div
                          className={`flex items-center space-x-1 px-2 py-1 rounded border ${
                            patient.currentVitals.systolicBp < 90
                              ? 'bg-rose-950/80 border-rose-600 text-rose-200 font-bold animate-pulse'
                              : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        >
                          <Activity className="h-3 w-3 text-indigo-400" />
                          <span>BP: <strong>{patient.currentVitals.systolicBp}/{patient.currentVitals.diastolicBp}</strong></span>
                        </div>

                        {/* Heart Rate */}
                        <div
                          className={`flex items-center space-x-1 px-2 py-1 rounded border ${
                            patient.currentVitals.heartRate > 120
                              ? 'bg-rose-950/80 border-rose-600 text-rose-200 font-bold'
                              : 'bg-slate-950 border-slate-800 text-slate-300'
                          }`}
                        >
                          <Heart className="h-3 w-3 text-rose-400" />
                          <span>HR: <strong>{patient.currentVitals.heartRate}</strong> bpm</span>
                        </div>

                        {/* Resp Rate */}
                        <div className="flex items-center space-x-1 px-2 py-1 rounded border bg-slate-950 border-slate-800 text-slate-300">
                          <span>RR: <strong>{patient.currentVitals.respiratoryRate}</strong>/m</span>
                        </div>
                      </div>
                    </td>

                    {/* NEWS2 & Composite Risk Score */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="inline-flex flex-col items-center">
                        <div className="flex items-center space-x-1">
                          <span
                            className={`text-base font-extrabold font-mono ${
                              patient.triageEvaluation.compositeRiskScore >= 70
                                ? 'text-rose-400'
                                : patient.triageEvaluation.compositeRiskScore >= 45
                                ? 'text-orange-400'
                                : 'text-cyan-400'
                            }`}
                          >
                            {patient.triageEvaluation.compositeRiskScore}
                          </span>
                          <span className="text-[10px] text-slate-400">/100</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          NEWS2 Score: <strong className="text-slate-200">{patient.triageEvaluation.news2Score}</strong>
                        </div>
                      </div>
                    </td>

                    {/* ESI Level */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div
                        className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ring-1 ${esiBadge.bg}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${esiBadge.dot}`} />
                        <span>{esiBadge.label}</span>
                      </div>
                    </td>

                    {/* Actions: Explain & Clinician Review */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-2">
                        {/* Explain Button */}
                        <button
                          id={`explain-btn-${patient.id}`}
                          onClick={() => onSelectPatientForExplanation(patient)}
                          className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 hover:border-cyan-500/50 transition-all shadow-sm"
                          title="View clinical factor attribution breakdown"
                        >
                          <Info className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Explain AI</span>
                        </button>

                        {/* Clinician Decision Button */}
                        <button
                          id={`action-btn-${patient.id}`}
                          onClick={() => onOpenClinicianAction(patient)}
                          className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${
                            hasClinicianApproved
                              ? 'bg-emerald-950/70 border border-emerald-600 text-emerald-300 hover:bg-emerald-900/60'
                              : isCritical
                              ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-rose-600/20 animate-pulse'
                              : 'bg-purple-600 text-white hover:bg-purple-500 shadow-purple-600/20'
                          }`}
                        >
                          {hasClinicianApproved ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              <span>Clinician Signed</span>
                            </>
                          ) : (
                            <>
                              <Stethoscope className="h-3.5 w-3.5" />
                              <span>Clinician Action</span>
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
};
