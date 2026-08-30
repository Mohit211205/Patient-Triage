import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SimulationControls } from './components/SimulationControls';
import { TriageQueueTable } from './components/TriageQueueTable';
import { ExplainabilityDrawer } from './components/ExplainabilityDrawer';
import { HumanInTheLoopModal } from './components/HumanInTheLoopModal';
import { PitchDeckView } from './components/PitchDeckView';
import { CodeExplorer } from './components/CodeExplorer';
import { generateCohortAtMinute } from './data/patientData';
import { Patient, ActiveTab, ClinicianReview } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('triage-board');
  const [minute, setMinute] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [patients, setPatients] = useState<Patient[]>(() => generateCohortAtMinute(0));
  const [selectedPatientForExplanation, setSelectedPatientForExplanation] = useState<Patient | null>(null);
  const [patientForClinicianAction, setPatientForClinicianAction] = useState<Patient | null>(null);
  const [clinicianReviews, setClinicianReviews] = useState<Record<string, ClinicianReview>>({});

  // Auto-play telemetry stream ticker
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setMinute((prev) => {
          if (prev >= 30) {
            setIsPlaying(false);
            return 30;
          }
          return prev + 1;
        });
      }, 2500);
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Update cohort whenever minute changes
  useEffect(() => {
    const updated = generateCohortAtMinute(minute);
    // Re-attach saved clinician reviews if any
    const withReviews = updated.map((p) => {
      if (clinicianReviews[p.id]) {
        return { ...p, clinicianReview: clinicianReviews[p.id] };
      }
      return p;
    });
    setPatients(withReviews);

    // Keep active modal/drawer data synchronized
    if (selectedPatientForExplanation) {
      const refreshed = withReviews.find((p) => p.id === selectedPatientForExplanation.id);
      if (refreshed) setSelectedPatientForExplanation(refreshed);
    }
    if (patientForClinicianAction) {
      const refreshed = withReviews.find((p) => p.id === patientForClinicianAction.id);
      if (refreshed) setPatientForClinicianAction(refreshed);
    }
  }, [minute, clinicianReviews]);

  // Handlers
  const handleTrigger25MinScenario = () => {
    setMinute(25);
    setIsPlaying(false);
    // Auto open explanation for Arthur Jenkins to showcase hackathon scenario
    const arthur = generateCohortAtMinute(25).find((p) => p.id === 'PT-8492');
    if (arthur) {
      setSelectedPatientForExplanation(arthur);
    }
  };

  const handleReset = () => {
    setMinute(0);
    setIsPlaying(false);
    setClinicianReviews({});
    setSelectedPatientForExplanation(null);
    setPatientForClinicianAction(null);
  };

  const handleSaveClinicianReview = (patientId: string, review: ClinicianReview) => {
    setClinicianReviews((prev) => ({
      ...prev,
      [patientId]: review,
    }));
  };

  const criticalAlertCount = patients.filter((p) => p.triageEvaluation.esiLevel === 1).length;
  const hasDecompensated = minute >= 25;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Navigation & Status Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        simulatedMinute={minute}
        criticalAlertCount={criticalAlertCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {activeTab === 'triage-board' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Live Telemetry Stream Scrubber */}
            <SimulationControls
              minute={minute}
              setMinute={setMinute}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              onTrigger25MinScenario={handleTrigger25MinScenario}
              onReset={handleReset}
              hasDecompensated={hasDecompensated}
            />

            {/* Prioritized Patient Queue */}
            <TriageQueueTable
              patients={patients}
              onSelectPatientForExplanation={(pt) => setSelectedPatientForExplanation(pt)}
              onOpenClinicianAction={(pt) => setPatientForClinicianAction(pt)}
              selectedPatientId={selectedPatientForExplanation?.id}
            />
          </div>
        )}

        {activeTab === 'pitch-deck' && (
          <div className="animate-in fade-in duration-200">
            <PitchDeckView />
          </div>
        )}

        {activeTab === 'codebase-viewer' && (
          <div className="animate-in fade-in duration-200">
            <CodeExplorer />
          </div>
        )}
      </main>

      {/* Explainability Drawer */}
      <ExplainabilityDrawer
        patient={selectedPatientForExplanation}
        onClose={() => setSelectedPatientForExplanation(null)}
        onOpenClinicianAction={(pt) => setPatientForClinicianAction(pt)}
      />

      {/* Human-in-the-Loop Decision Modal */}
      <HumanInTheLoopModal
        patient={patientForClinicianAction}
        onClose={() => setPatientForClinicianAction(null)}
        onSaveReview={handleSaveClinicianReview}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 py-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>PatientTriage.ai</strong> · Accenture Innovation Challenge 2026
          </span>
          <span>
            Team GEEKEN · Janhavi Hatekar & Mohit Attri (IIT Mandi)
          </span>
        </div>
      </footer>
    </div>
  );
}
