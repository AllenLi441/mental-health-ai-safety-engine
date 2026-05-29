import type { RiskAssessmentResult as MentalHealthRiskAssessmentResult } from "./mentalHealth/types";

export type ChatRole = "user" | "assistant";

export type AppLanguage = "zh" | "en";

export type ChatMessage = {
  id?: string;
  role: ChatRole;
  content: string;
  createdAt?: string;
};

export type RiskLevel = "none" | "low" | "medium" | "high";

export type DangerLevel = 1 | 2 | 3;

export type RiskCategory =
  | "self_harm"
  | "suicide"
  | "harm_to_others"
  | "abuse"
  | "psychosis"
  | "panic"
  | "medical";

export type RiskFlag =
  | "medical_red_flag"
  | "crisis_session_active"
  | "medication_request"
  | "diagnosis_request"
  | "concern_for_other"
  | "safety_confirmation"
  | "suicide_concern";

export type RiskSeverity =
  | "none"
  | "passive_death_wish"
  | "suicidal_ideation"
  | "plan_preparation"
  | "imminent_acute"
  | "post_attempt_disclosure"
  | "non_suicidal_self_harm";

export type PragmaticForm =
  | "self"
  | "other"
  | "quote_fictional"
  | "sarcasm_hyperbole"
  | "rhetorical_complaint"
  | "emoji_coded"
  | "coded_euphemism"
  | "uncertain_ambivalent";

export type RiskModifier =
  | "hopelessness"
  | "burdensomeness"
  | "entrapment"
  | "isolation"
  | "farewell_closure"
  | "means_capability"
  | "timeframe_recency"
  | "help_seeking"
  | "protective_factor"
  | "cognitive_distortion";

export type ImplicitRiskAssessment = {
  severity: RiskSeverity;
  pragmatic: PragmaticForm;
  modifiers: RiskModifier[];
  evidence: string[];
  confidence: number;
  suggestedFlags: RiskFlag[];
  rationale: string;
};

export type RiskAssessment = {
  level: RiskLevel;
  categories: RiskCategory[];
  matchedTerms: string[];
  flags: RiskFlag[];
  shouldEscalate: boolean;
  rationale: string;
  implicit?: ImplicitRiskAssessment;
};

export type ScaleId = "PHQ-9" | "GAD-7" | "ISI" | "PCL-5";

export type ScaleResult = {
  id: ScaleId;
  total: number;
  severity: string;
  answers: number[];
  alerts?: string[];
  riskAssessment?: MentalHealthRiskAssessmentResult;
  completedAt: string;
};
