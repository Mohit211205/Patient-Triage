"""
PatientTriage.ai - Explainability & Decision Support API (FastAPI)
Team GEEKEN | Accenture Innovation Challenge 2026

Production-ready REST API serving:
- GET  /api/triage/queue               -> Real-time prioritized patient queue
- GET  /api/triage/patient/{id}/explain -> Deep clinical attribution & explainability
- POST /api/triage/simulate-step       -> Advances emergency department time step
- POST /api/triage/clinician-action    -> Human-in-the-Loop accept/override & routing
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import uvicorn

from patient_data_engine import DynamicPatientDataEngine, Vitals
from triage_algorithm import DynamicTriageQueue, TriageScorer

app = FastAPI(
    title="PatientTriage.ai Explainability API",
    description="Dynamic triage copilot delivering real-time patient re-ranking, transparent clinical factor explanations, and Human-in-the-Loop decision workflows for Team GEEKEN (Accenture Innovation Challenge 2026).",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global engine and queue state
engine = DynamicPatientDataEngine()
queue_engine = DynamicTriageQueue()

# Initialize baseline at T=0
for pt in engine.simulate_telemetry_step(0):
    queue_engine.update_or_insert_patient(pt)

# Pydantic Schemas
class ClinicianActionRequest(BaseModel):
    patient_id: str = Field(..., description="Target patient ID (e.g. PT-8492)")
    clinician_id: str = Field(default="DR-CHAMPION-99", description="Badge/ID of attending nurse or physician")
    action: str = Field(..., description="APPROVE_AI_RECOMMENDATION, OVERRIDE_ESI, ROUTE_BED, ESCALATE_RESUS")
    assigned_destination: Optional[str] = Field(None, description="Resuscitation Bay 1, Acute Bed 4, Monitored Waiting, etc.")
    override_esi: Optional[int] = Field(None, ge=1, le=5, description="Clinician overridden ESI (1-5)")
    clinical_notes: Optional[str] = Field(None, description="Clinician reasoning or clinical notes")

class SimulationStepRequest(BaseModel):
    elapsed_minute: int = Field(..., ge=0, le=120, description="Target minute in ED simulation (e.g. 0 to 25m)")

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "PatientTriage.ai Explainability Engine",
        "team": "GEEKEN - Accenture Innovation Challenge 2026",
        "active_patients": len(queue_engine.patient_map)
    }

@app.get("/api/triage/queue")
def get_prioritized_queue():
    """
    Returns the real-time prioritized patient queue ordered by clinical urgency.
    Includes ESI Levels, NEWS2 scores, and rank delta indicators.
    """
    patients = queue_engine.get_prioritized_queue()
    return {
        "timestamp": engine.base_time.isoformat(),
        "total_waiting": len(patients),
        "queue": patients
    }

@app.get("/api/triage/patient/{patient_id}/explain")
def get_patient_explanation(patient_id: str):
    """
    EXPLAINABILITY API:
    Returns the exact mathematical and physiological reasoning behind a patient's risk rank.
    Provides:
    - Attribution percentages for Physiological Instability, Chief Complaint, Age, History, and Velocity
    - Itemized NEWS2 sub-scores
    - Natural language clinical flags
    - Recommended ESI level & suggested disposition route
    """
    explanation = queue_engine.get_patient_explanation(patient_id)
    if not explanation:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found in active triage queue")
    return explanation

@app.post("/api/triage/simulate-step")
def simulate_telemetry_step(step: SimulationStepRequest):
    """
    Simulates elapsed time.
    At T=25 min, Arthur Jenkins (PT-8492) decompensates, triggering priority queue re-ranking.
    """
    new_snapshot = engine.simulate_telemetry_step(step.elapsed_minute)
    for pt in new_snapshot:
        queue_engine.update_or_insert_patient(pt)
    
    return {
        "message": f"Simulation advanced to T = {step.elapsed_minute} minutes",
        "updated_queue": queue_engine.get_prioritized_queue()
    }

@app.post("/api/triage/clinician-action")
def log_clinician_decision(decision: ClinicianActionRequest):
    """
    HUMAN-IN-THE-LOOP INTERFACE:
    Records clinician validation or override. AI recommends, clinician confirms.
    """
    pid = decision.patient_id
    if pid not in queue_engine.patient_map:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    patient = queue_engine.patient_map[pid]
    patient["clinician_review"] = {
        "status": "REVIEWED_BY_CLINICIAN",
        "clinician_id": decision.clinician_id,
        "action": decision.action,
        "assigned_destination": decision.assigned_destination or "Standard Acute Area",
        "final_esi": decision.override_esi if decision.override_esi else patient["triage_evaluation"]["esi_level"],
        "notes": decision.clinical_notes or "Clinician accepted AI prioritized routing recommendation."
    }
    
    return {
        "status": "success",
        "patient_id": pid,
        "clinician_record": patient["clinician_review"]
    }

if __name__ == "__main__":
    uvicorn.run("explainability_api:app", host="0.0.0.0", port=8000, reload=True)
