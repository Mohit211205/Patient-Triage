export interface Vitals {
  heartRate: number;
  systolicBp: number;
  diastolicBp: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  temperature: number;
  consciousnessLevel: 'Alert' | 'Voice' | 'Pain' | 'Unresponsive';
  supplementalOxygen: boolean;
}

export interface VitalHistoryPoint extends Vitals {
  minute: number;
  timestamp: string;
}

export interface RiskComponents {
  physiologicalInstability: number;
  chiefComplaintRedFlags: number;
  ageAndComorbidities: number;
  vitalVelocityDeterioration: number;
}

export interface News2Breakdown {
  respirationRate: number;
  oxygenSaturation: number;
  supplementalO2: number;
  systolicBp: number;
  heartRate: number;
  consciousness: number;
  temperature: number;
}

export interface TriageEvaluation {
  compositeRiskScore: number;
  news2Score: number;
  news2Breakdown: News2Breakdown;
  riskComponents: RiskComponents;
  esiLevel: 1 | 2 | 3 | 4 | 5;
  urgencyCategory: string;
  actionRecommendation: string;
  velocityDesc: string;
  needsUrgentReassessment: boolean;
}

export interface ClinicianReview {
  status: 'PENDING' | 'REVIEWED_BY_CLINICIAN';
  clinicianId: string;
  action: 'APPROVE_AI_RECOMMENDATION' | 'OVERRIDE_ESI' | 'ROUTE_BED' | 'ESCALATE_RESUS';
  assignedDestination: string;
  finalEsi: number;
  notes: string;
  reviewedAt: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  chiefComplaint: string;
  arrivalTime: string;
  elapsedMinutes: number;
  medicalHistory: string[];
  currentVitals: Vitals;
  vitalsHistory: VitalHistoryPoint[];
  triageEvaluation: TriageEvaluation;
  currentRank: number;
  previousRank?: number;
  isDeterioratingCase?: boolean;
  clinicianReview?: ClinicianReview;
}

export type ActiveTab = 'triage-board' | 'patient-timeline' | 'pitch-deck' | 'codebase-viewer';
