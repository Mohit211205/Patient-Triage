"""
PatientTriage.ai - Dynamic Triage Priority Queue Algorithm
Team GEEKEN | Accenture Innovation Challenge 2026

Calculates real-time clinical risk scores using:
1. NEWS2 (National Early Warning Score 2) validated physiological scoring
2. ESI (Emergency Severity Index) Level 1-5 mapping
3. Chief Complaint & Comorbidity vulnerability modifiers
4. Vital Trend Velocity (Rate of deterioration ΔRisk/Δt)
5. Dynamic Priority Queue re-ranking with explainable feature contributions
"""

import heapq
from typing import Dict, List, Any, Tuple, Optional
from datetime import datetime

class TriageScorer:
    """Computes standardized clinical risk scores with explainable subcomponents."""
    
    @staticmethod
    def calculate_news2(vitals: Dict[str, Any]) -> Tuple[int, Dict[str, int]]:
        """
        Calculates Royal College of Physicians NEWS2 score.
        Returns: (total_news2_score, itemized_breakdown)
        """
        breakdown = {}
        
        # 1. Respiration Rate (breaths/min)
        rr = vitals.get("respiratory_rate", 16)
        if rr <= 8:
            breakdown["respiration_rate"] = 3
        elif 9 <= rr <= 11:
            breakdown["respiration_rate"] = 1
        elif 12 <= rr <= 20:
            breakdown["respiration_rate"] = 0
        elif 21 <= rr <= 24:
            breakdown["respiration_rate"] = 2
        else: # >= 25
            breakdown["respiration_rate"] = 3

        # 2. Oxygen Saturation (SpO2 %)
        spo2 = vitals.get("oxygen_saturation", 98.0)
        if spo2 <= 91:
            breakdown["oxygen_saturation"] = 3
        elif 92 <= spo2 <= 93:
            breakdown["oxygen_saturation"] = 2
        elif 94 <= spo2 <= 95:
            breakdown["oxygen_saturation"] = 1
        else: # >= 96
            breakdown["oxygen_saturation"] = 0

        # 3. Supplemental Oxygen
        if vitals.get("supplemental_oxygen", False):
            breakdown["supplemental_o2"] = 2
        else:
            breakdown["supplemental_o2"] = 0

        # 4. Systolic Blood Pressure (mmHg)
        sbp = vitals.get("systolic_bp", 120)
        if sbp <= 90:
            breakdown["systolic_bp"] = 3
        elif 91 <= sbp <= 100:
            breakdown["systolic_bp"] = 2
        elif 101 <= sbp <= 110:
            breakdown["systolic_bp"] = 1
        elif 111 <= sbp <= 219:
            breakdown["systolic_bp"] = 0
        else: # >= 220
            breakdown["systolic_bp"] = 3

        # 5. Heart Rate (bpm)
        hr = vitals.get("heart_rate", 75)
        if hr <= 40:
            breakdown["heart_rate"] = 3
        elif 41 <= hr <= 50:
            breakdown["heart_rate"] = 1
        elif 51 <= hr <= 90:
            breakdown["heart_rate"] = 0
        elif 91 <= hr <= 110:
            breakdown["heart_rate"] = 1
        elif 111 <= hr <= 130:
            breakdown["heart_rate"] = 2
        else: # >= 131
            breakdown["heart_rate"] = 3

        # 6. Consciousness (AVPU)
        consciousness = vitals.get("consciousness_level", "Alert")
        if consciousness == "Alert":
            breakdown["consciousness"] = 0
        else:
            breakdown["consciousness"] = 3

        # 7. Temperature (°C)
        temp = vitals.get("temperature", 37.0)
        if temp <= 35.0:
            breakdown["temperature"] = 3
        elif 35.1 <= temp <= 36.0:
            breakdown["temperature"] = 1
        elif 36.1 <= temp <= 38.0:
            breakdown["temperature"] = 0
        elif 38.1 <= temp <= 39.0:
            breakdown["temperature"] = 1
        else: # >= 39.1
            breakdown["temperature"] = 2

        total_news2 = sum(breakdown.values())
        return total_news2, breakdown

    @classmethod
    def calculate_holistic_risk(cls, patient: Dict[str, Any]) -> Dict[str, Any]:
        """
        Combines physiological NEWS2, high-risk red-flag symptoms,
        age vulnerability, comorbidity burden, and vital trajectory velocity.
        """
        vitals = patient["current_vitals"]
        news2_score, news2_breakdown = cls.calculate_news2(vitals)

        # Baseline weighted points (0 to 100 scale)
        risk_components: Dict[str, float] = {}
        
        # Physiological component (Max 45 pts from NEWS2)
        physio_points = min(45.0, news2_score * 3.5)
        risk_components["Physiological Instability (NEWS2)"] = round(physio_points, 1)

        # Symptom red flags (Max 25 pts)
        complaint = patient.get("chief_complaint", "").lower()
        symptom_pts = 0.0
        if "chest" in complaint or "pressure" in complaint or "cardiac" in complaint:
            symptom_pts += 18.0
        if "dyspnea" in complaint or "shortness of breath" in complaint or "breathing" in complaint:
            symptom_pts += 12.0
        if "fever" in complaint or "nausea" in complaint or "pain" in complaint:
            symptom_pts += 5.0
        if "confusion" in complaint or "altered" in complaint:
            symptom_pts += 15.0
        
        symptom_pts = min(25.0, symptom_pts)
        risk_components["Chief Complaint Red Flags"] = round(symptom_pts, 1)

        # Age & Comorbidity Vulnerability (Max 18 pts)
        age = patient.get("age", 30)
        age_pts = 0.0
        if age >= 75:
            age_pts += 10.0
        elif age >= 65:
            age_pts += 7.0
        elif age >= 50:
            age_pts += 3.0

        history = [h.lower() for h in patient.get("medical_history", [])]
        comorbid_pts = 0.0
        if any("coronary" in h or "cad" in h or "heart" in h for h in history):
            comorbid_pts += 5.0
        if any("diabetes" in h for h in history):
            comorbid_pts += 3.0
        if any("ckd" in h or "kidney" in h for h in history):
            comorbid_pts += 4.0
        
        vuln_pts = min(18.0, age_pts + comorbid_pts)
        risk_components["Age & Comorbidity Risk"] = round(vuln_pts, 1)

        # Vital Velocity (Deterioration Rate ΔRisk/Δt over last window)
        history_records = patient.get("vitals_history", [])
        velocity_pts = 0.0
        velocity_desc = "Stable trend"
        if len(history_records) >= 2:
            prev_record = history_records[-2]
            prev_spo2 = prev_record.get("oxygen_saturation", vitals.get("oxygen_saturation"))
            curr_spo2 = vitals.get("oxygen_saturation")
            prev_sbp = prev_record.get("systolic_bp", vitals.get("systolic_bp"))
            curr_sbp = vitals.get("systolic_bp")

            spo2_drop = prev_spo2 - curr_spo2
            sbp_drop = prev_sbp - curr_sbp

            if spo2_drop > 3.0 or sbp_drop > 15.0:
                velocity_pts = 12.0
                velocity_desc = f"Rapid Decompensation Alert: SpO2 dropped {spo2_drop:.1f}%, SBP dropped {sbp_drop} mmHg"
            elif spo2_drop > 1.5 or sbp_drop > 8.0:
                velocity_pts = 6.0
                velocity_desc = f"Moderate downward trend: SpO2 -{spo2_drop:.1f}%, SBP -{sbp_drop} mmHg"

        risk_components["Vital Velocity / Deterioration"] = round(velocity_pts, 1)

        # Aggregate total composite risk score (0 to 100)
        composite_score = min(100.0, sum(risk_components.values()))

        # Determine Recommended ESI (Emergency Severity Index 1-5)
        # ESI 1: Immediate resuscitation required (Hypoxia <88, SBP <90 + altered / extreme NEWS2 >= 7)
        # ESI 2: High risk, time-sensitive (Chest pain + abnormal vitals or NEWS2 5-6)
        # ESI 3: Urgent, multiple resources (NEWS2 3-4, moderate pain)
        # ESI 4: Semi-urgent (NEWS2 1-2, single resource)
        # ESI 5: Non-urgent (NEWS2 0, routine)
        if composite_score >= 70 or news2_score >= 7 or vitals.get("oxygen_saturation", 100) < 88.0 or vitals.get("systolic_bp", 120) < 90:
            esi_level = 1
            urgency_category = "IMMEDIATE (Resuscitation)"
            action_recommendation = "Route to Resuscitation Bay 1 immediately. Page Cardiology & Resus Team."
        elif composite_score >= 48 or news2_score >= 5 or ("chest" in complaint and age >= 60):
            esi_level = 2
            urgency_category = "EMERGENCY (High Risk)"
            action_recommendation = "Move to monitored Acute Bed within 10 min. STAT ECG & Troponin ordered."
        elif composite_score >= 28 or news2_score >= 3:
            esi_level = 3
            urgency_category = "URGENT"
            action_recommendation = "Route to Sub-Acute Bay. Needs IV line, blood panel & reassessment q30m."
        elif composite_score >= 15:
            esi_level = 4
            urgency_category = "LESS URGENT"
            action_recommendation = "Fast-track assessment area. Oral analgesia and standard vitals q60m."
        else:
            esi_level = 5
            urgency_category = "NON-URGENT"
            action_recommendation = "Outpatient / Minor Injuries Unit queue."

        return {
            "composite_risk_score": round(composite_score, 1),
            "news2_score": news2_score,
            "news2_breakdown": news2_breakdown,
            "risk_components": risk_components,
            "esi_level": esi_level,
            "urgency_category": urgency_category,
            "action_recommendation": action_recommendation,
            "velocity_desc": velocity_desc,
            "needs_urgent_reassessment": (news2_score >= 5 or velocity_pts > 0)
        }

class DynamicTriageQueue:
    """Priority queue dynamically maintaining patient ranks based on real-time risk."""

    def __init__(self):
        self.patient_map: Dict[str, Dict[str, Any]] = {}

    def update_or_insert_patient(self, patient_data: Dict[str, Any]) -> Dict[str, Any]:
        """Calculates risk score and updates patient in priority queue."""
        pid = patient_data["patient_id"]
        risk_profile = TriageScorer.calculate_holistic_risk(patient_data)
        
        # Track rank changes
        previous_rank = None
        if pid in self.patient_map:
            previous_rank = self.patient_map[pid].get("current_rank")

        merged_data = {
            **patient_data,
            "triage_evaluation": risk_profile,
            "last_assessed": datetime.now().strftime("%H:%M:%S"),
            "previous_rank": previous_rank
        }
        self.patient_map[pid] = merged_data
        self._recalculate_ranks()
        return self.patient_map[pid]

    def _recalculate_ranks(self):
        """Sorts patients descending by composite_risk_score, then arrival wait time."""
        sorted_patients = sorted(
            self.patient_map.values(),
            key=lambda p: (
                -p["triage_evaluation"]["composite_risk_score"],
                p["triage_evaluation"]["esi_level"],
                -p.get("elapsed_minutes", 0)
            )
        )
        for idx, pt in enumerate(sorted_patients):
            pt["current_rank"] = idx + 1

    def get_prioritized_queue(self) -> List[Dict[str, Any]]:
        """Returns ordered list of patients by emergency priority."""
        return sorted(self.patient_map.values(), key=lambda p: p.get("current_rank", 999))

    def get_patient_explanation(self, patient_id: str) -> Optional[Dict[str, Any]]:
        """Returns deep clinical explainability rationale for a specific patient."""
        if patient_id not in self.patient_map:
            return None
        
        pt = self.patient_map[patient_id]
        eval_data = pt["triage_evaluation"]
        vitals = pt["current_vitals"]

        # Synthesize clinician-friendly explanations
        critical_flags = []
        if vitals.get("oxygen_saturation", 100) < 90.0:
            critical_flags.append(f"CRITICAL HYPOXIA (SpO2 {vitals['oxygen_saturation']}%) - High risk of respiratory failure")
        if vitals.get("systolic_bp", 120) < 90:
            critical_flags.append(f"HEMODYNAMIC INSTABILITY (BP {vitals['systolic_bp']}/{vitals['diastolic_bp']}) - Impending cardiogenic shock")
        if vitals.get("heart_rate", 80) > 120:
            critical_flags.append(f"MARKED TACHYCARDIA (HR {vitals['heart_rate']} bpm) - Compensatory stress")
        if "chest" in pt.get("chief_complaint", "").lower():
            critical_flags.append("ACUTE ISCHEMIC PROFILE - High probability acute coronary syndrome")
        if pt.get("age", 0) >= 65 and "Coronary Artery Disease" in pt.get("medical_history", []):
            critical_flags.append("HIGH-RISK BASELINE - Elderly patient with pre-existing CAD & DM-2")

        return {
            "patient_id": patient_id,
            "patient_name": pt["name"],
            "current_rank": pt.get("current_rank"),
            "esi_level": eval_data["esi_level"],
            "urgency_category": eval_data["urgency_category"],
            "composite_risk_score": eval_data["composite_risk_score"],
            "news2_score": eval_data["news2_score"],
            "critical_flags": critical_flags,
            "risk_component_attribution": eval_data["risk_components"],
            "news2_breakdown": eval_data["news2_breakdown"],
            "clinical_recommendation": eval_data["action_recommendation"],
            "vital_trend_velocity": eval_data["velocity_desc"],
            "human_in_the_loop_prompt": "AI recommends immediate prioritization. Clinician must verify airway, breathing, and confirm bed assignment."
        }

if __name__ == "__main__":
    from patient_data_engine import DynamicPatientDataEngine
    engine = DynamicPatientDataEngine()
    triage_queue = DynamicTriageQueue()

    print("📊 Evaluating Initial Cohort T=0m...")
    for pt in engine.simulate_telemetry_step(0):
        triage_queue.update_or_insert_patient(pt)

    print("\n--- Initial Queue (T = 0 min) ---")
    for pt in triage_queue.get_prioritized_queue():
        print(f"Rank #{pt['current_rank']} | {pt['name']} ({pt['patient_id']}) | Risk: {pt['triage_evaluation']['composite_risk_score']} | ESI: {pt['triage_evaluation']['esi_level']} | Complaint: {pt['chief_complaint'][:40]}...")

    print("\n⚡ Simulating T=25m Decompensation for 67yo Arthur Jenkins...")
    for pt in engine.simulate_telemetry_step(25):
        triage_queue.update_or_insert_patient(pt)

    print("\n--- Dynamic Re-ranked Queue (T = 25 min) ---")
    for pt in triage_queue.get_prioritized_queue():
        rank_change = ""
        if pt.get("previous_rank"):
            delta = pt["previous_rank"] - pt["current_rank"]
            rank_change = f"(Moved +{delta} spots UP!)" if delta > 0 else f"({delta})"
        print(f"Rank #{pt['current_rank']} {rank_change} | {pt['name']} ({pt['patient_id']}) | Risk: {pt['triage_evaluation']['composite_risk_score']} | ESI: {pt['triage_evaluation']['esi_level']}")
