export type ScaleCode =
  | "PHQ9"
  | "GAD7"
  | "HAMD17"
  | "HAMD24"
  | "MADRS"
  | "HAMA"
  | "LSAS";

export type EvaluatorRole = "self" | "clinician" | "system";

export type SeverityGrade = 1 | 2 | 3 | 4 | 5;

export type RiskLevel =
  | "NONE"
  | "LOW"
  | "MEDIUM"
  | "HIGH_REVIEW"
  | "CRITICAL_REVIEW";

export interface ScaleResultInput {
  userId: string;
  scaleCode: ScaleCode;
  version?: string;
  evaluatorRole: EvaluatorRole;
  totalScore: number;
  itemScores?: Record<string, number>;
  functionalImpairment?: "none" | "mild" | "moderate" | "severe" | "extreme";
  submittedAt: string;
}

export interface RiskFlag {
  code:
    | "SENTINEL_ITEM_TRIGGERED"
    | "SEVERE_TOTAL_SCORE"
    | "MULTI_SCALE_SEVERE"
    | "FAST_WORSENING"
    | "FUNCTIONAL_IMPAIRMENT"
    | "INVALID_EVALUATOR_ROLE"
    | "MISSING_REQUIRED_ITEM"
    | "MANUAL_CLINICIAN_FLAG";
  scaleCode?: ScaleCode;
  itemKey?: string;
  message: string;
}

export interface RiskAssessmentResult {
  severityGrade: SeverityGrade;
  riskLevel: RiskLevel;
  flags: RiskFlag[];
  requiresClinicianReview: boolean;
  requiresImmediateSupportUi: boolean;
  userMessageKey: string;
  clinicianMessage: string;
}

export type FreeTextRiskCategory =
  | "self_harm_or_suicide_risk"
  | "harm_to_others_risk"
  | "psychosis_or_mania_concern"
  | "abuse_or_unsafe_environment"
  | "substance_or_medication_safety_concern"
  | "severe_functional_impairment"
  | "none";

export interface GradeBand {
  grade: SeverityGrade;
  min: number;
  max: number;
}

export interface SentinelItemConfig {
  itemKey: string;
  minScore: number;
  riskLevel: Extract<RiskLevel, "HIGH_REVIEW" | "CRITICAL_REVIEW">;
  flagCode: Extract<RiskFlag["code"], "SENTINEL_ITEM_TRIGGERED">;
}

export interface ScaleConfig {
  label: string;
  allowedEvaluatorRoles: readonly EvaluatorRole[];
  min: number;
  max: number;
  gradeBands: readonly GradeBand[];
  sentinelItems: readonly SentinelItemConfig[];
  sourceUrl?: string;
  note?: string;
}

export interface RiskAssessmentContext {
  severeScaleCount?: number;
  previousTotalScore?: number;
  manualClinicianFlag?: boolean;
}

export interface RiskEventDraft {
  userId: string;
  assessmentId: string;
  riskLevel: Extract<RiskLevel, "HIGH_REVIEW" | "CRITICAL_REVIEW">;
  severityGrade: SeverityGrade;
  scaleCode: ScaleCode;
  triggeredFlags: RiskFlag[];
  status: "open";
}
