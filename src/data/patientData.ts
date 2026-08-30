import { Patient, Vitals, TriageEvaluation, News2Breakdown, RiskComponents, VitalHistoryPoint } from '../types';

export function calculateNews2(vitals: Vitals): { total: number; breakdown: News2Breakdown } {
  const breakdown: News2Breakdown = {
    respirationRate: 0,
    oxygenSaturation: 0,
    supplementalO2: vitals.supplementalOxygen ? 2 : 0,
    systolicBp: 0,
    heartRate: 0,
    consciousness: vitals.consciousnessLevel === 'Alert' ? 0 : 3,
    temperature: 0,
  };

  // RR
  if (vitals.respiratoryRate <= 8) breakdown.respirationRate = 3;
  else if (vitals.respiratoryRate <= 11) breakdown.respirationRate = 1;
  else if (vitals.respiratoryRate <= 20) breakdown.respirationRate = 0;
  else if (vitals.respiratoryRate <= 24) breakdown.respirationRate = 2;
  else breakdown.respirationRate = 3;

  // SpO2
  if (vitals.oxygenSaturation <= 91) breakdown.oxygenSaturation = 3;
  else if (vitals.oxygenSaturation <= 93) breakdown.oxygenSaturation = 2;
  else if (vitals.oxygenSaturation <= 95) breakdown.oxygenSaturation = 1;
  else breakdown.oxygenSaturation = 0;

  // SBP
  if (vitals.systolicBp <= 90) breakdown.systolicBp = 3;
  else if (vitals.systolicBp <= 100) breakdown.systolicBp = 2;
  else if (vitals.systolicBp <= 110) breakdown.systolicBp = 1;
  else if (vitals.systolicBp <= 219) breakdown.systolicBp = 0;
  else breakdown.systolicBp = 3;

  // HR
  if (vitals.heartRate <= 40) breakdown.heartRate = 3;
  else if (vitals.heartRate <= 50) breakdown.heartRate = 1;
  else if (vitals.heartRate <= 90) breakdown.heartRate = 0;
  else if (vitals.heartRate <= 110) breakdown.heartRate = 1;
  else if (vitals.heartRate <= 130) breakdown.heartRate = 2;
  else breakdown.heartRate = 3;

  // Temp
  if (vitals.temperature <= 35.0) breakdown.temperature = 3;
  else if (vitals.temperature <= 36.0) breakdown.temperature = 1;
  else if (vitals.temperature <= 38.0) breakdown.temperature = 0;
  else if (vitals.temperature <= 39.0) breakdown.temperature = 1;
  else breakdown.temperature = 2;

  const total =
    breakdown.respirationRate +
    breakdown.oxygenSaturation +
    breakdown.supplementalO2 +
    breakdown.systolicBp +
    breakdown.heartRate +
    breakdown.consciousness +
    breakdown.temperature;

  return { total, breakdown };
}

export function evaluatePatientRisk(
  patient: Omit<Patient, 'triageEvaluation' | 'currentRank'>
): TriageEvaluation {
  const { total: news2Score, breakdown: news2Breakdown } = calculateNews2(patient.currentVitals);

  const physiologicalInstability = Math.min(45, news2Score * 3.5);

  let chiefComplaintRedFlags = 0;
  const cc = patient.chiefComplaint.toLowerCase();
  if (cc.includes('chest') || cc.includes('pressure') || cc.includes('cardiac')) chiefComplaintRedFlags += 18;
  if (cc.includes('dyspnea') || cc.includes('shortness of breath') || cc.includes('breathing')) chiefComplaintRedFlags += 12;
  if (cc.includes('fever') || cc.includes('nausea') || cc.includes('pain')) chiefComplaintRedFlags += 5;
  if (cc.includes('confusion') || cc.includes('weakness')) chiefComplaintRedFlags += 10;
  chiefComplaintRedFlags = Math.min(25, chiefComplaintRedFlags);

  let ageAndComorbidities = 0;
  if (patient.age >= 75) ageAndComorbidities += 10;
  else if (patient.age >= 65) ageAndComorbidities += 7;
  else if (patient.age >= 50) ageAndComorbidities += 3;

  const history = patient.medicalHistory.map((h) => h.toLowerCase());
  if (history.some((h) => h.includes('coronary') || h.includes('cad') || h.includes('heart'))) ageAndComorbidities += 5;
  if (history.some((h) => h.includes('diabetes'))) ageAndComorbidities += 3;
  if (history.some((h) => h.includes('kidney') || h.includes('ckd'))) ageAndComorbidities += 4;
  ageAndComorbidities = Math.min(18, ageAndComorbidities);

  let vitalVelocityDeterioration = 0;
  let velocityDesc = 'Physiologically stable';

  if (patient.vitalsHistory.length >= 2) {
    const prev = patient.vitalsHistory[patient.vitalsHistory.length - 2];
    const curr = patient.currentVitals;
    const spo2Drop = prev.oxygenSaturation - curr.oxygenSaturation;
    const sbpDrop = prev.systolicBp - curr.systolicBp;

    if (spo2Drop > 3.0 || sbpDrop > 15) {
      vitalVelocityDeterioration = 12.0;
      velocityDesc = `Rapid Decompensation: SpO2 dropped ${spo2Drop.toFixed(1)}%, SBP fell ${sbpDrop} mmHg`;
    } else if (spo2Drop > 1.5 || sbpDrop > 8) {
      vitalVelocityDeterioration = 6.0;
      velocityDesc = `Moderate downward trend: SpO2 -${spo2Drop.toFixed(1)}%, SBP -${sbpDrop} mmHg`;
    }
  }

  const compositeRiskScore = Math.min(
    100,
    physiologicalInstability + chiefComplaintRedFlags + ageAndComorbidities + vitalVelocityDeterioration
  );

  let esiLevel: 1 | 2 | 3 | 4 | 5 = 5;
  let urgencyCategory = 'NON-URGENT';
  let actionRecommendation = 'Outpatient / Minor Injuries Unit queue.';

  if (
    compositeRiskScore >= 70 ||
    news2Score >= 7 ||
    patient.currentVitals.oxygenSaturation < 88 ||
    patient.currentVitals.systolicBp < 90
  ) {
    esiLevel = 1;
    urgencyCategory = 'IMMEDIATE (Resuscitation)';
    actionRecommendation = 'Route to Resuscitation Bay 1 immediately. STAT Airway & Cardiology Code.';
  } else if (compositeRiskScore >= 48 || news2Score >= 5 || (cc.includes('chest') && patient.age >= 60)) {
    esiLevel = 2;
    urgencyCategory = 'EMERGENCY (High Risk)';
    actionRecommendation = 'Move to monitored Acute Bed within 10 min. STAT 12-lead ECG & serial troponins.';
  } else if (compositeRiskScore >= 28 || news2Score >= 3) {
    esiLevel = 3;
    urgencyCategory = 'URGENT';
    actionRecommendation = 'Route to Sub-Acute Bay. Establish IV access, lab draw, reassess q30m.';
  } else if (compositeRiskScore >= 15) {
    esiLevel = 4;
    urgencyCategory = 'LESS URGENT';
    actionRecommendation = 'Fast-track assessment area. Oral analgesia and standard vitals q60m.';
  }

  const riskComponents: RiskComponents = {
    physiologicalInstability: Math.round(physiologicalInstability * 10) / 10,
    chiefComplaintRedFlags: Math.round(chiefComplaintRedFlags * 10) / 10,
    ageAndComorbidities: Math.round(ageAndComorbidities * 10) / 10,
    vitalVelocityDeterioration: Math.round(vitalVelocityDeterioration * 10) / 10,
  };

  return {
    compositeRiskScore: Math.round(compositeRiskScore * 10) / 10,
    news2Score,
    news2Breakdown,
    riskComponents,
    esiLevel,
    urgencyCategory,
    actionRecommendation,
    velocityDesc,
    needsUrgentReassessment: news2Score >= 5 || vitalVelocityDeterioration > 0,
  };
}

export function generateCohortAtMinute(minute: number): Patient[] {
  // 1. Arthur Jenkins (67yo Male - Chest Pain deterioration case)
  let ajVitals: Vitals;
  if (minute < 10) {
    ajVitals = {
      heartRate: 86,
      systolicBp: 134,
      diastolicBp: 84,
      respiratoryRate: 18,
      oxygenSaturation: 96.0,
      temperature: 36.8,
      consciousnessLevel: 'Alert',
      supplementalOxygen: false,
    };
  } else if (minute < 20) {
    const delta = minute - 10;
    ajVitals = {
      heartRate: 94 + delta,
      systolicBp: 126 - delta * 2,
      diastolicBp: 78 - delta,
      respiratoryRate: 21 + Math.floor(delta / 3),
      oxygenSaturation: Math.max(92, 95.5 - delta * 0.4),
      temperature: 36.9,
      consciousnessLevel: 'Alert',
      supplementalOxygen: false,
    };
  } else if (minute < 25) {
    const delta = minute - 20;
    ajVitals = {
      heartRate: 112 + delta * 2,
      systolicBp: 102 - delta * 3,
      diastolicBp: 65 - delta * 2,
      respiratoryRate: 25 + delta,
      oxygenSaturation: 90.0 - delta * 0.7,
      temperature: 37.1,
      consciousnessLevel: 'Voice',
      supplementalOxygen: false,
    };
  } else {
    // T >= 25min: Acute Cardiogenic Shock & Hypoxic Decompensation
    ajVitals = {
      heartRate: 128,
      systolicBp: 86,
      diastolicBp: 52,
      respiratoryRate: 30,
      oxygenSaturation: 86.5,
      temperature: 37.2,
      consciousnessLevel: 'Voice',
      supplementalOxygen: true,
    };
  }

  // Prepopulate history
  const ajHistory: VitalHistoryPoint[] = [
    {
      minute: 0,
      timestamp: '09:00:00',
      heartRate: 86,
      systolicBp: 134,
      diastolicBp: 84,
      respiratoryRate: 18,
      oxygenSaturation: 96.0,
      temperature: 36.8,
      consciousnessLevel: 'Alert',
      supplementalOxygen: false,
    },
  ];
  if (minute >= 10) {
    ajHistory.push({
      minute: 10,
      timestamp: '09:10:00',
      heartRate: 94,
      systolicBp: 126,
      diastolicBp: 78,
      respiratoryRate: 21,
      oxygenSaturation: 95.5,
      temperature: 36.9,
      consciousnessLevel: 'Alert',
      supplementalOxygen: false,
    });
  }
  if (minute >= 20) {
    ajHistory.push({
      minute: 20,
      timestamp: '09:20:00',
      heartRate: 112,
      systolicBp: 102,
      diastolicBp: 65,
      respiratoryRate: 25,
      oxygenSaturation: 90.0,
      temperature: 37.1,
      consciousnessLevel: 'Voice',
      supplementalOxygen: false,
    });
  }
  if (minute >= 25) {
    ajHistory.push({
      minute: 25,
      timestamp: '09:25:00',
      ...ajVitals,
    });
  }

  const rawPatients: Omit<Patient, 'triageEvaluation' | 'currentRank'>[] = [
    {
      id: 'PT-8492',
      name: 'Arthur Jenkins',
      age: 67,
      gender: 'Male',
      chiefComplaint: 'Substernal chest pressure radiating to left jaw & mild dyspnea',
      arrivalTime: '09:00:00',
      elapsedMinutes: minute,
      medicalHistory: ['Coronary Artery Disease', 'Type 2 Diabetes', 'Hypertension'],
      currentVitals: ajVitals,
      vitalsHistory: ajHistory,
      isDeterioratingCase: true,
    },
    {
      id: 'PT-3104',
      name: 'Liam Vance',
      age: 24,
      gender: 'Male',
      chiefComplaint: 'Right lower quadrant abdominal pain, nausea, fever (38.6°C)',
      arrivalTime: '08:48:00',
      elapsedMinutes: 12 + minute,
      medicalHistory: ['None'],
      currentVitals: {
        heartRate: 104,
        systolicBp: 122,
        diastolicBp: 78,
        respiratoryRate: 20,
        oxygenSaturation: 98.0,
        temperature: 38.6,
        consciousnessLevel: 'Alert',
        supplementalOxygen: false,
      },
      vitalsHistory: [
        {
          minute: 0,
          timestamp: '08:48:00',
          heartRate: 104,
          systolicBp: 122,
          diastolicBp: 78,
          respiratoryRate: 20,
          oxygenSaturation: 98.0,
          temperature: 38.6,
          consciousnessLevel: 'Alert',
          supplementalOxygen: false,
        },
      ],
      isDeterioratingCase: false,
    },
    {
      id: 'PT-9012',
      name: 'Clara Higgins',
      age: 81,
      gender: 'Female',
      chiefComplaint: 'Generalized profound weakness, poor oral intake x3 days, mild delirium',
      arrivalTime: '08:42:00',
      elapsedMinutes: 18 + minute,
      medicalHistory: ['CKD Stage 3', 'Atrial Fibrillation', 'Heart Failure'],
      currentVitals: {
        heartRate: 94,
        systolicBp: 110,
        diastolicBp: 66,
        respiratoryRate: 22,
        oxygenSaturation: 94.0,
        temperature: 36.4,
        consciousnessLevel: 'Alert',
        supplementalOxygen: false,
      },
      vitalsHistory: [
        {
          minute: 0,
          timestamp: '08:42:00',
          heartRate: 94,
          systolicBp: 110,
          diastolicBp: 66,
          respiratoryRate: 22,
          oxygenSaturation: 94.0,
          temperature: 36.4,
          consciousnessLevel: 'Alert',
          supplementalOxygen: false,
        },
      ],
      isDeterioratingCase: false,
    },
    {
      id: 'PT-5521',
      name: 'Elena Rostova',
      age: 45,
      gender: 'Female',
      chiefComplaint: 'Severe unilateral throbbing headache, visual aura, photophobia',
      arrivalTime: '08:30:00',
      elapsedMinutes: 30 + minute,
      medicalHistory: ['Chronic Migraines'],
      currentVitals: {
        heartRate: 74,
        systolicBp: 128,
        diastolicBp: 82,
        respiratoryRate: 16,
        oxygenSaturation: 99.0,
        temperature: 36.6,
        consciousnessLevel: 'Alert',
        supplementalOxygen: false,
      },
      vitalsHistory: [
        {
          minute: 0,
          timestamp: '08:30:00',
          heartRate: 74,
          systolicBp: 128,
          diastolicBp: 82,
          respiratoryRate: 16,
          oxygenSaturation: 99.0,
          temperature: 36.6,
          consciousnessLevel: 'Alert',
          supplementalOxygen: false,
        },
      ],
      isDeterioratingCase: false,
    },
    {
      id: 'PT-1844',
      name: 'Marcus Brody',
      age: 33,
      gender: 'Male',
      chiefComplaint: 'Inversion injury right ankle while running, severe edema, non-weight bearing',
      arrivalTime: '08:20:00',
      elapsedMinutes: 40 + minute,
      medicalHistory: ['Mild Asthma'],
      currentVitals: {
        heartRate: 78,
        systolicBp: 120,
        diastolicBp: 80,
        respiratoryRate: 14,
        oxygenSaturation: 99.0,
        temperature: 36.7,
        consciousnessLevel: 'Alert',
        supplementalOxygen: false,
      },
      vitalsHistory: [
        {
          minute: 0,
          timestamp: '08:20:00',
          heartRate: 78,
          systolicBp: 120,
          diastolicBp: 80,
          respiratoryRate: 14,
          oxygenSaturation: 99.0,
          temperature: 36.7,
          consciousnessLevel: 'Alert',
          supplementalOxygen: false,
        },
      ],
      isDeterioratingCase: false,
    },
  ];

  // Evaluate each patient
  const evaluated = rawPatients.map((p) => {
    const triageEvaluation = evaluatePatientRisk(p);
    return {
      ...p,
      triageEvaluation,
      currentRank: 0,
    } as Patient;
  });

  // Sort descending by compositeRiskScore, then ESI level
  evaluated.sort((a, b) => {
    if (b.triageEvaluation.compositeRiskScore !== a.triageEvaluation.compositeRiskScore) {
      return b.triageEvaluation.compositeRiskScore - a.triageEvaluation.compositeRiskScore;
    }
    return a.triageEvaluation.esiLevel - b.triageEvaluation.esiLevel;
  });

  // Assign ranks
  evaluated.forEach((p, idx) => {
    p.currentRank = idx + 1;
    // Calculate previous rank delta if Arthur Jenkins
    if (p.id === 'PT-8492') {
      p.previousRank = minute >= 25 ? 2 : 2;
    }
  });

  return evaluated;
}
