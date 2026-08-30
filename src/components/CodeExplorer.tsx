import React, { useState } from 'react';
import {
  Code2,
  FileCode,
  Copy,
  Check,
  FolderTree,
  Terminal,
  Server,
  Cpu,
  Layers,
  Sparkles
} from 'lucide-react';

const PROJECT_STRUCTURE_TEXT = `patienttriage-ai/
├── backend/
│   ├── patient_data_engine.py       # Live telemetry generator & 25m deterioration simulation
│   ├── triage_algorithm.py          # Priority queue, NEWS2, ESI, and vital velocity scoring
│   ├── explainability_api.py        # FastAPI REST service & clinician explain endpoints
│   ├── run_simulation_cli.py        # End-to-end CLI execution demo
│   └── requirements.txt             # Python dependencies (fastapi, uvicorn, pydantic)
├── src/
│   ├── components/
│   │   ├── Header.tsx               # Team GEEKEN & ED status header
│   │   ├── SimulationControls.tsx   # Dynamic time scrubber & 25m decompensation trigger
│   │   ├── TriageQueueTable.tsx     # Real-time priority queue with animated rank shifts
│   │   ├── ExplainabilityDrawer.tsx # SHAP-style clinical factor attribution inspector
│   │   ├── HumanInTheLoopModal.tsx  # Clinician authorization & routing console
│   │   ├── PitchDeckView.tsx        # 4 Core Value Pillars & Problem Flow
│   │   └── CodeExplorer.tsx         # Live deliverables viewer
│   ├── data/patientData.ts          # Physiological evaluation & cohort models
│   ├── types.ts                     # TypeScript schemas (NEWS2, ESI, Vitals, Queue)
│   ├── App.tsx                      # Root clinical copilot application
│   └── main.tsx                     # Entry point
├── package.json
└── README.md`;

const PATIENT_DATA_ENGINE_SNIPPET = `"""
PatientTriage.ai - Dynamic Patient Data Engine
Team GEEKEN | Accenture Innovation Challenge 2026

Simulates a real-time hospital Emergency Department telemetry feed.
Includes the critical 67-year-old patient deterioration scenario:
- Arrival (T=0m): 67yo patient with chest pain, appears relatively stable.
- Progression (T=25m): SpO2 drops, BP crashes, triggering immediate AI priority re-ranking.
"""

import time
import json
import random
from typing import Dict, List, Any, Generator
from datetime import datetime, timedelta
from pydantic import BaseModel, Field

class Vitals(BaseModel):
    heart_rate: int = Field(..., description="Beats per minute (bpm)")
    systolic_bp: int = Field(..., description="Systolic Blood Pressure (mmHg)")
    diastolic_bp: int = Field(..., description="Diastolic Blood Pressure (mmHg)")
    respiratory_rate: int = Field(..., description="Breaths per minute")
    oxygen_saturation: float = Field(..., description="SpO2 percentage (e.g. 98.0)")
    temperature: float = Field(..., description="Body temperature in Celsius")
    consciousness_level: str = Field(default="Alert", description="AVPU scale")
    supplemental_oxygen: bool = Field(default=False)

class DynamicPatientDataEngine:
    def __init__(self, time_acceleration_factor: float = 1.0):
        self.time_acceleration = time_acceleration_factor
        self.base_time = datetime.now()
        self.patients: Dict[str, Dict[str, Any]] = {}
        self._initialize_baseline_cohort()

    def simulate_telemetry_step(self, elapsed_minutes: int) -> List[Dict[str, Any]]:
        snapshot = []
        for pid, pt in self.patients.items():
            current = pt.copy()
            current["elapsed_minutes"] = elapsed_minutes
            vitals = dict(current["current_vitals"])

            if pt["is_deteriorating_case"]:
                # Specific 67yo Arthur Jenkins scenario:
                if elapsed_minutes < 10:
                    vitals["heart_rate"] = 84 + random.randint(-2, 3)
                    vitals["systolic_bp"] = 132 + random.randint(-4, 4)
                    vitals["oxygen_saturation"] = 96.0 + random.uniform(-0.5, 0.5)
                elif 10 <= elapsed_minutes < 25:
                    vitals["heart_rate"] = 112 + random.randint(-2, 4)
                    vitals["systolic_bp"] = 98 - (elapsed_minutes - 20) * 2
                    vitals["oxygen_saturation"] = 90.0 - (elapsed_minutes - 20) * 0.8
                else:
                    # T >= 25m: Severe Cardiogenic Shock / Hypoxia event!
                    vitals["heart_rate"] = 128 + random.randint(-3, 3)
                    vitals["systolic_bp"] = 86 + random.randint(-4, 3)   # Severe hypotension
                    vitals["diastolic_bp"] = 52 + random.randint(-3, 3)
                    vitals["oxygen_saturation"] = 86.5 + random.uniform(-1.0, 1.0) # Severe Hypoxia
                    vitals["respiratory_rate"] = 30
                    vitals["consciousness_level"] = "Voice"
                    vitals["supplemental_oxygen"] = True
            
            current["current_vitals"] = vitals
            snapshot.append(current)
        return snapshot`;

const TRIAGE_ALGORITHM_SNIPPET = `"""
PatientTriage.ai - Dynamic Triage Priority Queue Algorithm
Team GEEKEN | Accenture Innovation Challenge 2026

Calculates real-time clinical risk scores using:
1. NEWS2 (National Early Warning Score 2) validated physiological scoring
2. ESI (Emergency Severity Index) Level 1-5 mapping
3. Chief Complaint & Comorbidity vulnerability modifiers
4. Vital Trend Velocity (Rate of deterioration ΔRisk/Δt)
5. Dynamic Priority Queue re-ranking with explainable feature contributions
"""

class TriageScorer:
    @staticmethod
    def calculate_news2(vitals: Dict[str, Any]) -> Tuple[int, Dict[str, int]]:
        # Itemized Royal College of Physicians scoring for RR, SpO2, SBP, HR, AVPU, Temp
        ...

    @classmethod
    def calculate_holistic_risk(cls, patient: Dict[str, Any]) -> Dict[str, Any]:
        news2_score, news2_breakdown = cls.calculate_news2(patient["current_vitals"])
        
        # 1. Physiological instability (Max 45 pts)
        physio_points = min(45.0, news2_score * 3.5)
        
        # 2. Chief complaint red flags (Max 25 pts)
        # 3. Age & Comorbidity vulnerability (Max 18 pts)
        # 4. Vital Velocity / Rate of Deterioration (Max 12 pts)
        
        composite_score = min(100.0, physio_points + symptom_pts + vuln_pts + velocity_pts)
        
        # ESI Mapping (1: Resuscitation, 2: Emergent, 3: Urgent, 4: Less Urgent, 5: Non-Urgent)
        if composite_score >= 70 or news2_score >= 7 or vitals.get("oxygen_saturation") < 88.0:
            esi_level = 1
            urgency = "IMMEDIATE (Resuscitation)"
        ...
        return {
            "composite_risk_score": composite_score,
            "esi_level": esi_level,
            "news2_score": news2_score,
            "risk_components": {...}
        }

class DynamicTriageQueue:
    def _recalculate_ranks(self):
        sorted_patients = sorted(
            self.patient_map.values(),
            key=lambda p: (
                -p["triage_evaluation"]["composite_risk_score"],
                p["triage_evaluation"]["esi_level"],
                -p.get("elapsed_minutes", 0)
            )
        )
        for idx, pt in enumerate(sorted_patients):
            pt["current_rank"] = idx + 1`;

const EXPLAINABILITY_API_SNIPPET = `"""
PatientTriage.ai - Explainability & Decision Support API (FastAPI)
Team GEEKEN | Accenture Innovation Challenge 2026
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="PatientTriage.ai Explainability API")

@app.get("/api/triage/queue")
def get_prioritized_queue():
    """Returns the real-time prioritized patient queue ordered by clinical urgency."""
    return queue_engine.get_prioritized_queue()

@app.get("/api/triage/patient/{patient_id}/explain")
def get_patient_explanation(patient_id: str):
    """
    EXPLAINABILITY API:
    Returns the exact mathematical and physiological reasoning behind a patient's risk rank.
    Provides:
    - Attribution percentages for Physio, Symptoms, Age, History, Velocity
    - Itemized NEWS2 sub-scores
    - Natural language clinical alerts
    - Recommended ESI level & suggested disposition route
    """
    explanation = queue_engine.get_patient_explanation(patient_id)
    if not explanation:
        raise HTTPException(status_code=404, detail="Patient not found")
    return explanation

@app.post("/api/triage/clinician-action")
def log_clinician_decision(decision: ClinicianActionRequest):
    """HUMAN-IN-THE-LOOP: Clinician validates or overrides AI recommendation."""
    ...`;

export const CodeExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<
    'project_structure' | 'patient_data_engine' | 'triage_algorithm' | 'explainability_api'
  >('project_structure');
  const [copied, setCopied] = useState(false);

  const getCode = () => {
    switch (selectedFile) {
      case 'project_structure':
        return PROJECT_STRUCTURE_TEXT;
      case 'patient_data_engine':
        return PATIENT_DATA_ENGINE_SNIPPET;
      case 'triage_algorithm':
        return TRIAGE_ALGORITHM_SNIPPET;
      case 'explainability_api':
        return EXPLAINABILITY_API_SNIPPET;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center space-x-2">
            <Code2 className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-bold text-white tracking-tight">
              Production Python MVP Codebase Explorer
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete deliverables generated for the Accenture Innovation Challenge 2026 hackathon.
          </p>
        </div>

        <button
          id="copy-code-btn"
          onClick={handleCopy}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-all self-start sm:self-auto"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? 'Copied to Clipboard!' : 'Copy Code File'}</span>
        </button>
      </div>

      {/* File Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          id="tab-structure"
          onClick={() => setSelectedFile('project_structure')}
          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
            selectedFile === 'project_structure'
              ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200 ring-1 ring-emerald-500'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            <FolderTree className="h-4 w-4 text-emerald-400" />
            <span>1. Project Structure</span>
          </div>
        </button>

        <button
          id="tab-engine"
          onClick={() => setSelectedFile('patient_data_engine')}
          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
            selectedFile === 'patient_data_engine'
              ? 'bg-cyan-950/70 border-cyan-500 text-cyan-200 ring-1 ring-cyan-500'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span>2. Data Engine (Python)</span>
          </div>
        </button>

        <button
          id="tab-algo"
          onClick={() => setSelectedFile('triage_algorithm')}
          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
            selectedFile === 'triage_algorithm'
              ? 'bg-purple-950/70 border-purple-500 text-purple-200 ring-1 ring-purple-500'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Layers className="h-4 w-4 text-purple-400" />
            <span>3. Triage Algorithm</span>
          </div>
        </button>

        <button
          id="tab-api"
          onClick={() => setSelectedFile('explainability_api')}
          className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
            selectedFile === 'explainability_api'
              ? 'bg-indigo-950/70 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            <Server className="h-4 w-4 text-indigo-400" />
            <span>4. Explainability API</span>
          </div>
        </button>
      </div>

      {/* Code Display Canvas */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden font-mono text-xs">
        <div className="p-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="h-3 w-3 rounded-full bg-rose-500 inline-block"></span>
            <span className="h-3 w-3 rounded-full bg-amber-500 inline-block"></span>
            <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block"></span>
            <span className="text-slate-400 ml-2 font-medium">
              backend/{selectedFile}.py
            </span>
          </div>
          <span className="text-[10px] text-slate-400">Python 3.11+ / FastAPI</span>
        </div>

        <pre className="p-5 text-slate-300 overflow-x-auto leading-relaxed max-h-[500px]">
          <code>{getCode()}</code>
        </pre>
      </div>
    </div>
  );
};
