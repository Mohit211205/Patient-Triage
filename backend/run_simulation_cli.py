#!/usr/bin/env python3
"""
PatientTriage.ai - End-to-End Simulation CLI
Team GEEKEN | Accenture Innovation Challenge 2026

Demonstrates the real-time continuous triage loop:
1. Ingests initial patient cohort at T = 0m.
2. Evaluates baseline risk scores and builds Priority Queue.
3. Steps forward to T = 25m where 67yo Arthur Jenkins suffers acute hypoxic/hypotensive decompensation.
4. Triggers instant re-ranking and serves granular clinical Explainability output.
"""

import json
from patient_data_engine import DynamicPatientDataEngine
from triage_algorithm import DynamicTriageQueue

def print_banner(title: str):
    print("\n" + "=" * 80)
    print(f"🏥 {title.upper()}")
    print("=" * 80)

def main():
    engine = DynamicPatientDataEngine()
    queue = DynamicTriageQueue()

    print_banner("PatientTriage.ai - Team GEEKEN (Accenture Innovation Challenge 2026)")
    print("Initializing Emergency Department live triage stream...")

    # Step 1: T = 0 minutes
    print_banner("Step 1: Ingesting Initial Patient Cohort (T = 0 minutes)")
    t0_data = engine.simulate_telemetry_step(0)
    for pt in t0_data:
        queue.update_or_insert_patient(pt)

    print(f"{'Rank':<5} | {'Patient ID':<10} | {'Name':<18} | {'Age':<4} | {'Risk Score':<11} | {'ESI':<5} | {'Chief Complaint'}")
    print("-" * 80)
    for pt in queue.get_prioritized_queue():
        score = pt["triage_evaluation"]["composite_risk_score"]
        esi = pt["triage_evaluation"]["esi_level"]
        print(f"#{pt['current_rank']:<4} | {pt['patient_id']:<10} | {pt['name']:<18} | {pt['age']:<4} | {score:<11.1f} | ESI-{esi} | {pt['chief_complaint'][:32]}...")

    # Focus on Patient PT-8492 at T=0
    target_p0 = next(p for p in t0_data if p["patient_id"] == "PT-8492")
    print(f"\n>> Focus Case: {target_p0['name']} (Age {target_p0['age']}) at T=0 min:")
    print(f"   Vitals: HR {target_p0['current_vitals']['heart_rate']} bpm, BP {target_p0['current_vitals']['systolic_bp']}/{target_p0['current_vitals']['diastolic_bp']} mmHg, SpO2 {target_p0['current_vitals']['oxygen_saturation']}%, RR {target_p0['current_vitals']['respiratory_rate']}/min")
    print(f"   Initial Triage: Rank #{target_p0.get('current_rank', 2)} (ESI Level {target_p0['triage_evaluation']['esi_level']}) - Stable appearance")

    # Step 2: Time jumps to T = 25 minutes
    print_banner("Step 2: Time Jumps to T = 25 minutes (Dynamic Telemetry Decompensation)")
    print("⚡ Real-time telemetry event: Patient PT-8492 oxygen saturation drops from 96% -> 86.5%, Blood Pressure collapses from 134/84 -> 86/52 mmHg.")
    
    t25_data = engine.simulate_telemetry_step(25)
    for pt in t25_data:
        queue.update_or_insert_patient(pt)

    print_banner("Step 3: Dynamic Priority Queue Automatic Re-ranking (T = 25 minutes)")
    print(f"{'Rank':<5} | {'Patient ID':<10} | {'Name':<18} | {'Delta':<10} | {'Risk Score':<11} | {'ESI':<5} | {'Urgency Category'}")
    print("-" * 80)
    for pt in queue.get_prioritized_queue():
        score = pt["triage_evaluation"]["composite_risk_score"]
        esi = pt["triage_evaluation"]["esi_level"]
        prev_rank = pt.get("previous_rank", pt["current_rank"])
        diff = prev_rank - pt["current_rank"]
        delta_str = f"▲ +{diff} UP!" if diff > 0 else ("▼ " + str(diff) if diff < 0 else "--")
        print(f"#{pt['current_rank']:<4} | {pt['patient_id']:<10} | {pt['name']:<18} | {delta_str:<10} | {score:<11.1f} | ESI-{esi} | {pt['triage_evaluation']['urgency_category']}")

    # Step 4: Explainability API output for the clinician
    print_banner("Step 4: Clinical Explainability API Output (/api/triage/patient/PT-8492/explain)")
    explanation = queue.get_patient_explanation("PT-8492")
    print(json.dumps(explanation, indent=2))

    print("\n✅ Simulation Complete: PatientTriage.ai successfully prevented manual mis-prioritization and flagged silent deterioration!")

if __name__ == "__main__":
    main()
