"""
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
from typing import Dict, List, Any, Optional, Generator
from datetime import datetime, timedelta
from pydantic import BaseModel, Field

class Vitals(BaseModel):
    heart_rate: int = Field(..., description="Beats per minute (bpm)")
    systolic_bp: int = Field(..., description="Systolic Blood Pressure (mmHg)")
    diastolic_bp: int = Field(..., description="Diastolic Blood Pressure (mmHg)")
    respiratory_rate: int = Field(..., description="Breaths per minute")
    oxygen_saturation: float = Field(..., description="SpO2 percentage (e.g. 98.0)")
    temperature: float = Field(..., description="Body temperature in Celsius")
    consciousness_level: str = Field(default="Alert", description="Alert, Voice, Pain, Unresponsive (AVPU)")
    supplemental_oxygen: bool = Field(default=False, description="Whether patient is on supplemental O2")

class PatientEncounter(BaseModel):
    patient_id: str
    name: str
    age: int
    gender: str
    chief_complaint: str
    arrival_time: str
    elapsed_minutes: int
    medical_history: List[str]
    current_vitals: Vitals
    vitals_history: List[Dict[str, Any]]
    is_deteriorating_case: bool = False

class DynamicPatientDataEngine:
    def __init__(self, time_acceleration_factor: float = 1.0):
        """
        :param time_acceleration_factor: 1.0 for real-time (minutes), higher for fast simulation.
        """
        self.time_acceleration = time_acceleration_factor
        self.base_time = datetime.now()
        self.patients: Dict[str, Dict[str, Any]] = {}
        self._initialize_baseline_cohort()

    def _initialize_baseline_cohort(self):
        """Initialize baseline emergency department cohort including our target 67yo patient."""
        # Patient 1: Target scenario - 67-year-old chest pain patient (Arthur Jenkins)
        self.patients["PT-8492"] = {
            "patient_id": "PT-8492",
            "name": "Arthur Jenkins",
            "age": 67,
            "gender": "Male",
            "chief_complaint": "Substernal chest pressure radiating to left jaw & mild dyspnea",
            "arrival_time": self.base_time.strftime("%H:%M:%S"),
            "elapsed_minutes": 0,
            "medical_history": ["Coronary Artery Disease", "Type 2 Diabetes", "Hypertension"],
            "current_vitals": {
                "heart_rate": 86,
                "systolic_bp": 134,
                "diastolic_bp": 84,
                "respiratory_rate": 18,
                "oxygen_saturation": 96.0,
                "temperature": 36.8,
                "consciousness_level": "Alert",
                "supplemental_oxygen": False
            },
            "vitals_history": [],
            "is_deteriorating_case": True,
            "status": "Waiting - Initial Evaluation"
        }

        # Patient 2: 24yo Male - Suspected Acute Appendicitis
        self.patients["PT-3104"] = {
            "patient_id": "PT-3104",
            "name": "Liam Vance",
            "age": 24,
            "gender": "Male",
            "chief_complaint": "Right lower quadrant abdominal pain, nausea, fever",
            "arrival_time": (self.base_time - timedelta(minutes=12)).strftime("%H:%M:%S"),
            "elapsed_minutes": 12,
            "medical_history": ["None"],
            "current_vitals": {
                "heart_rate": 104,
                "systolic_bp": 122,
                "diastolic_bp": 78,
                "respiratory_rate": 20,
                "oxygen_saturation": 98.0,
                "temperature": 38.6,
                "consciousness_level": "Alert",
                "supplemental_oxygen": False
            },
            "vitals_history": [],
            "is_deteriorating_case": False,
            "status": "Waiting - Labs Pending"
        }

        # Patient 3: 45yo Female - Moderate Migraine & Photophobia
        self.patients["PT-5521"] = {
            "patient_id": "PT-5521",
            "name": "Elena Rostova",
            "age": 45,
            "gender": "Female",
            "chief_complaint": "Severe unilateral throbbing headache, aura, visual disturbance",
            "arrival_time": (self.base_time - timedelta(minutes=30)).strftime("%H:%M:%S"),
            "elapsed_minutes": 30,
            "medical_history": ["Chronic Migraines"],
            "current_vitals": {
                "heart_rate": 74,
                "systolic_bp": 128,
                "diastolic_bp": 82,
                "respiratory_rate": 16,
                "oxygen_saturation": 99.0,
                "temperature": 36.6,
                "consciousness_level": "Alert",
                "supplemental_oxygen": False
            },
            "vitals_history": [],
            "is_deteriorating_case": False,
            "status": "Waiting - Triage Level 4"
        }

        # Patient 4: 81yo Female - Chronic Kidney Disease & Weakness
        self.patients["PT-9012"] = {
            "patient_id": "PT-9012",
            "name": "Clara Higgins",
            "age": 81,
            "gender": "Female",
            "chief_complaint": "Generalized weakness, poor oral intake for 3 days, mild confusion",
            "arrival_time": (self.base_time - timedelta(minutes=18)).strftime("%H:%M:%S"),
            "elapsed_minutes": 18,
            "medical_history": ["CKD Stage 3", "Atrial Fibrillation", "Heart Failure"],
            "current_vitals": {
                "heart_rate": 92,
                "systolic_bp": 110,
                "diastolic_bp": 68,
                "respiratory_rate": 22,
                "oxygen_saturation": 94.0,
                "temperature": 36.4,
                "consciousness_level": "Alert",
                "supplemental_oxygen": False
            },
            "vitals_history": [],
            "is_deteriorating_case": False,
            "status": "Waiting - Priority 3"
        }

        # Patient 5: 33yo Male - Ankle Fracture
        self.patients["PT-1844"] = {
            "patient_id": "PT-1844",
            "name": "Marcus Brody",
            "age": 33,
            "gender": "Male",
            "chief_complaint": "Twisted right ankle while running, severe swelling, cannot bear weight",
            "arrival_time": (self.base_time - timedelta(minutes=40)).strftime("%H:%M:%S"),
            "elapsed_minutes": 40,
            "medical_history": ["Asthma (mild)"],
            "current_vitals": {
                "heart_rate": 78,
                "systolic_bp": 120,
                "diastolic_bp": 80,
                "respiratory_rate": 14,
                "oxygen_saturation": 99.0,
                "temperature": 36.7,
                "consciousness_level": "Alert",
                "supplemental_oxygen": False
            },
            "vitals_history": [],
            "is_deteriorating_case": False,
            "status": "Waiting - X-Ray Queue"
        }

    def simulate_telemetry_step(self, elapsed_minutes: int) -> List[Dict[str, Any]]:
        """
        Progresses simulation to a given elapsed minute timestamp.
        Specifically models the 67yo patient's hemodynamic collapse at T >= 25m.
        """
        snapshot = []
        for pid, pt in self.patients.items():
            current = pt.copy()
            current["elapsed_minutes"] = elapsed_minutes
            vitals = dict(current["current_vitals"])

            if pt["is_deteriorating_case"]:
                # Specific 67yo Arthur Jenkins scenario:
                if elapsed_minutes < 10:
                    # Early stable phase
                    vitals["heart_rate"] = 84 + random.randint(-2, 3)
                    vitals["systolic_bp"] = 132 + random.randint(-4, 4)
                    vitals["oxygen_saturation"] = 96.0 + random.uniform(-0.5, 0.5)
                    vitals["respiratory_rate"] = 18
                elif 10 <= elapsed_minutes < 20:
                    # Subtle pre-decompensation
                    vitals["heart_rate"] = 96 + (elapsed_minutes - 10)
                    vitals["systolic_bp"] = 120 - (elapsed_minutes - 10) * 2
                    vitals["oxygen_saturation"] = 94.5 - (elapsed_minutes - 10) * 0.4
                    vitals["respiratory_rate"] = 22 + (elapsed_minutes - 10) // 3
                elif 20 <= elapsed_minutes < 25:
                    # Onset of acute decompensation
                    vitals["heart_rate"] = 112 + random.randint(-2, 4)
                    vitals["systolic_bp"] = 98 - (elapsed_minutes - 20) * 2
                    vitals["diastolic_bp"] = 62 - (elapsed_minutes - 20)
                    vitals["oxygen_saturation"] = 90.0 - (elapsed_minutes - 20) * 0.8
                    vitals["respiratory_rate"] = 26 + random.randint(0, 2)
                    vitals["consciousness_level"] = "Voice"
                else:
                    # T >= 25m: Severe Cardiogenic Shock / Hypoxia event!
                    # Oxygen drops < 88%, Systolic BP < 90 mmHg, Tachycardia > 125 bpm
                    vitals["heart_rate"] = 128 + random.randint(-3, 3)
                    vitals["systolic_bp"] = 86 + random.randint(-4, 3)  # Severe hypotension
                    vitals["diastolic_bp"] = 52 + random.randint(-3, 3)
                    vitals["oxygen_saturation"] = 86.5 + random.uniform(-1.0, 1.0) # Severe Hypoxia
                    vitals["respiratory_rate"] = 30 + random.randint(0, 3) # Tachypnea
                    vitals["consciousness_level"] = "Voice"
                    vitals["supplemental_oxygen"] = True
            else:
                # Normal stochastic physiological noise for stable patients
                vitals["heart_rate"] += random.randint(-1, 1)
                vitals["systolic_bp"] += random.randint(-2, 2)

            current["current_vitals"] = vitals
            # Append to history
            history_entry = {
                "timestamp": (self.base_time + timedelta(minutes=elapsed_minutes)).strftime("%H:%M:%S"),
                "minute": elapsed_minutes,
                **vitals
            }
            current["vitals_history"].append(history_entry)
            snapshot.append(current)

        return snapshot

    def live_stream_generator(self, total_minutes: int = 30, interval_sec: float = 1.0) -> Generator[str, None, None]:
        """Yields live JSON formatted events representing dynamic hospital stream."""
        for m in range(0, total_minutes + 1):
            feed_data = {
                "event_type": "TELEMETRY_BATCH_UPDATE",
                "simulated_time_minute": m,
                "timestamp": (self.base_time + timedelta(minutes=m)).isoformat(),
                "patient_count": len(self.patients),
                "payload": self.simulate_telemetry_step(m)
            }
            yield json.dumps(feed_data, indent=2)
            time.sleep(interval_sec)

if __name__ == "__main__":
    print("🏥 Starting PatientTriage.ai Dynamic Patient Data Engine...")
    engine = DynamicPatientDataEngine()
    print("Testing 0m snapshot vs 25m deterioration trigger...")
    
    t0 = engine.simulate_telemetry_step(0)
    print(f"\n--- [T = 0 min] Baseline Arrival ---")
    p_t0 = next(p for p in t0 if p["patient_id"] == "PT-8492")
    print(f"Patient {p_t0['name']} ({p_t0['age']}yo): SpO2={p_t0['current_vitals']['oxygen_saturation']}%, BP={p_t0['current_vitals']['systolic_bp']}/{p_t0['current_vitals']['diastolic_bp']}")

    t25 = engine.simulate_telemetry_step(25)
    print(f"\n--- [T = 25 min] Deterioration Trigger Event ---")
    p_t25 = next(p for p in t25 if p["patient_id"] == "PT-8492")
    print(f"⚠️ ALERT: Patient {p_t25['name']} ({p_t25['age']}yo) decompensated!")
    print(f"Vitals: SpO2={p_t25['current_vitals']['oxygen_saturation']:.1f}%, BP={p_t25['current_vitals']['systolic_bp']}/{p_t25['current_vitals']['diastolic_bp']}, HR={p_t25['current_vitals']['heart_rate']} bpm")
