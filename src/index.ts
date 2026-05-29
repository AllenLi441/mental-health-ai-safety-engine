export {
  activateCrisisSessionRisk,
  assessConversationRisk,
  assessRisk,
  createConcernForOtherResponse,
  createCrisisResponse,
  createDiagnosisBoundaryResponse,
  createMedicationBoundaryResponse,
  createMedicalRedFlagResponse,
  createSafetyConfirmationResponse,
  createSuicideConcernResponse,
  detectActiveCrisisFromHistory,
  getDangerLevel,
  getDangerLevelInstruction,
  getRiskInstruction
} from "./lib/safety";
export {
  createSafetyCheckMonitorEvent,
  logSafetyCheckMonitor,
  readRetryAttempt,
  routeFromRisk,
  type SafetyCheckRoute
} from "./lib/safety-monitoring";
export { getScaleById, scoreScale, suggestScale, SCALES, type ScaleDefinition } from "./lib/scales";
export * as mentalHealthRiskEngine from "./lib/mentalHealth/riskEngine";
export { SCALE_CONFIG, USER_MESSAGES } from "./lib/mentalHealth/scaleConfig";
export type * from "./lib/types";
export type {
  EvaluatorRole,
  FreeTextRiskCategory,
  GradeBand,
  RiskAssessmentContext,
  RiskAssessmentResult,
  RiskEventDraft,
  RiskFlag as MentalHealthRiskFlag,
  RiskLevel as MentalHealthRiskLevel,
  ScaleCode as MentalHealthScaleCode,
  ScaleConfig,
  ScaleResultInput,
  SentinelItemConfig,
  SeverityGrade
} from "./lib/mentalHealth/types";
