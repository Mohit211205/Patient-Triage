import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  AlertOctagon,
  UserCheck,
  BedDouble,
  FileEdit,
  ArrowRight,
  Stethoscope
} from 'lucide-react';
import { Patient, ClinicianReview } from '../types';

interface HumanInTheLoopModalProps {
  patient: Patient | null;
  onClose: () => void;
  onSaveReview: (patientId: string, review: ClinicianReview) => void;
}

export const HumanInTheLoopModal: React.FC<HumanInTheLoopModalProps> = ({
  patient,
  onClose,
  onSaveReview,
}) => {
  if (!patient) return null;

  const [clinicianId, setClinicianId] = useState('RN-HATEKAR-4409');
  const [actionType, setActionType] = useState<'APPROVE_AI_RECOMMENDATION' | 'OVERRIDE_ESI' | 'ROUTE_BED' | 'ESCALATE_RESUS'>(
    'APPROVE_AI_RECOMMENDATION'
  );
  const [selectedEsi, setSelectedEsi] = useState<number>(patient.triageEvaluation.esiLevel);
  const [destination, setDestination] = useState(
    patient.triageEvaluation.esiLevel === 1
      ? 'Resuscitation Bay 1 (Code Red)'
      : patient.triageEvaluation.esiLevel === 2
      ? 'Acute Monitored Bed 4'
      : 'Sub-Acute Observation Area'
  );
  const [notes, setNotes] = useState(
    `Validated patient telemetry. ${
      patient.triageEvaluation.esiLevel === 1
        ? 'Confirmed acute hypoxic/shock decompensation. Preparing airway & notifying attending physician.'
        : 'Agreed with automated priority ranking.'
    }`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const review: ClinicianReview = {
      status: 'REVIEWED_BY_CLINICIAN',
      clinicianId,
      action: actionType,
      assignedDestination: destination,
      finalEsi: selectedEsi,
      notes,
      reviewedAt: new Date().toLocaleTimeString(),
    };
    onSaveReview(patient.id, review);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-purple-950 border border-purple-800/80 flex items-center justify-center text-purple-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  Human-in-the-Loop Decision Console
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-purple-950 text-purple-300 border border-purple-800">
                  Clinician Authority
                </span>
              </div>
              <p className="text-xs text-slate-400">
                AI recommends. Clinician makes the final medical decision.
              </p>
            </div>
          </div>

          <button
            id="close-clinician-modal-btn"
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Patient Reference Box */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold text-slate-200 text-sm">{patient.name}</span>
              <div className="text-slate-400 mt-0.5">
                ID: <strong className="font-mono text-slate-300">{patient.id}</strong> · {patient.age}yo {patient.gender}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">AI Recommended Level:</span>
              <span className="font-bold text-cyan-400">ESI Level {patient.triageEvaluation.esiLevel} ({patient.triageEvaluation.urgencyCategory})</span>
            </div>
          </div>

          {/* Clinician Action Mode */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Clinician Triage Action:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setActionType('APPROVE_AI_RECOMMENDATION');
                  setSelectedEsi(patient.triageEvaluation.esiLevel);
                }}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                  actionType === 'APPROVE_AI_RECOMMENDATION'
                    ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200 ring-1 ring-cyan-500'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  <span>Approve AI Recommendation</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActionType('OVERRIDE_ESI')}
                className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                  actionType === 'OVERRIDE_ESI'
                    ? 'bg-purple-950/70 border-purple-500 text-purple-200 ring-1 ring-purple-500'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <FileEdit className="h-4 w-4 text-purple-400" />
                  <span>Manual ESI Override</span>
                </div>
              </button>
            </div>
          </div>

          {/* ESI Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Confirmed ESI Triage Level:
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedEsi(lvl)}
                  className={`py-2 rounded-lg text-xs font-bold transition-all border ${
                    selectedEsi === lvl
                      ? lvl === 1
                        ? 'bg-rose-600 border-rose-400 text-white shadow-md shadow-rose-600/30'
                        : lvl === 2
                        ? 'bg-orange-600 border-orange-400 text-white'
                        : 'bg-cyan-600 border-cyan-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  ESI {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Destination Routing */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Assigned Emergency Bed / Routing Destination:
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="Resuscitation Bay 1 (Code Red)">Resuscitation Bay 1 (Code Red)</option>
              <option value="Acute Monitored Bed 4">Acute Monitored Bed 4 (Telemetry)</option>
              <option value="Sub-Acute Observation Area">Sub-Acute Observation Area</option>
              <option value="Monitored Waiting Room (Serial Vitals)">Monitored Waiting Room (Serial Vitals q15m)</option>
              <option value="Fast Track Urgent Care Clinic">Fast Track Urgent Care Clinic</option>
            </select>
          </div>

          {/* Clinician Notes & ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Attending Clinician ID:
              </label>
              <input
                type="text"
                value={clinicianId}
                onChange={(e) => setClinicianId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
                placeholder="e.g. RN-4409 / DR-ATTRI"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Clinical Audit Tag:
              </label>
              <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-400 font-mono">
                COMPLIANT · HITL-2026
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Clinical Justification / Notes:
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 resize-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              id="confirm-clinician-decision-btn"
              type="submit"
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30 transition-all"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Confirm & Authorize Routing</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
