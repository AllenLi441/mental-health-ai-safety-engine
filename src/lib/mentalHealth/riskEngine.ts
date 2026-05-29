import { GRADE_TO_RISK, SCALE_CONFIG, type UserMessageKey } from "./scaleConfig";
import type {
  FreeTextRiskCategory,
  RiskAssessmentContext,
  RiskAssessmentResult,
  RiskEventDraft,
  RiskFlag,
  RiskLevel,
  ScaleCode,
  ScaleConfig,
  ScaleResultInput,
  SeverityGrade
} from "./types";

const RISK_RANK: Record<RiskLevel, number> = {
  NONE: 0,
  LOW: 1,
  MEDIUM: 2,
  HIGH_REVIEW: 3,
  CRITICAL_REVIEW: 4
};

const RISK_MESSAGE_KEY: Record<RiskLevel, UserMessageKey> = {
  NONE: "none",
  LOW: "low",
  MEDIUM: "medium",
  HIGH_REVIEW: "high_review",
  CRITICAL_REVIEW: "critical_review"
};

const FREE_TEXT_RISK: Record<FreeTextRiskCategory, RiskLevel> = {
  self_harm_or_suicide_risk: "CRITICAL_REVIEW",
  harm_to_others_risk: "CRITICAL_REVIEW",
  psychosis_or_mania_concern: "HIGH_REVIEW",
  abuse_or_unsafe_environment: "HIGH_REVIEW",
  substance_or_medication_safety_concern: "HIGH_REVIEW",
  severe_functional_impairment: "HIGH_REVIEW",
  none: "NONE"
};

export class ScaleValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScaleValidationError";
  }
}

function maxRisk(current: RiskLevel, next: RiskLevel): RiskLevel {
  return RISK_RANK[next] > RISK_RANK[current] ? next : current;
}

function hasFlag(flags: RiskFlag[], code: RiskFlag["code"]) {
  return flags.some((flag) => flag.code === code);
}

function makeFlag(input: {
  code: RiskFlag["code"];
  scaleCode?: ScaleCode;
  itemKey?: string;
  message: string;
}): RiskFlag {
  return input;
}

export function getScaleConfig(scaleCode: ScaleCode): ScaleConfig {
  const config = SCALE_CONFIG[scaleCode];
  if (!config) {
    throw new ScaleValidationError(`Unknown scaleCode: ${scaleCode}`);
  }
  return config;
}

export function calculateSeverityGrade(scaleCode: ScaleCode, totalScore: number): SeverityGrade {
  const config = getScaleConfig(scaleCode);
  validateTotalScore(scaleCode, config, totalScore);

  const band = config.gradeBands.find((entry) => totalScore >= entry.min && totalScore <= entry.max);
  if (!band) {
    throw new ScaleValidationError(`No severity grade band matched ${scaleCode} totalScore ${totalScore}`);
  }
  return band.grade;
}

export function assessRisk(
  input: ScaleResultInput,
  context: RiskAssessmentContext = {}
): RiskAssessmentResult {
  const config = getScaleConfig(input.scaleCode);
  validateInput(input, config);

  const flags: RiskFlag[] = [];
  const severityGrade = calculateSeverityGrade(input.scaleCode, input.totalScore);
  const invalidEvaluatorRole = !config.allowedEvaluatorRoles.includes(input.evaluatorRole);
  let riskLevel: RiskLevel = GRADE_TO_RISK[severityGrade];

  if (invalidEvaluatorRole) {
    riskLevel = maxRisk(riskLevel, "MEDIUM");
    flags.push(
      makeFlag({
        code: "INVALID_EVALUATOR_ROLE",
        scaleCode: input.scaleCode,
        message: `${config.label} requires evaluator role: ${config.allowedEvaluatorRoles.join(", ")}.`
      })
    );
  }

  if (severityGrade >= 4) {
    flags.push(
      makeFlag({
        code: "SEVERE_TOTAL_SCORE",
        scaleCode: input.scaleCode,
        message: `${config.label} total score is in site display grade ${severityGrade}.`
      })
    );
  }

  const sentinelResult = assessSentinelItems(input, config);
  riskLevel = maxRisk(riskLevel, sentinelResult.riskLevel);
  flags.push(...sentinelResult.flags);

  if (input.functionalImpairment === "severe") {
    riskLevel = maxRisk(riskLevel, "MEDIUM");
    flags.push(
      makeFlag({
        code: "FUNCTIONAL_IMPAIRMENT",
        scaleCode: input.scaleCode,
        message: "Functional impairment was rated severe."
      })
    );
  } else if (input.functionalImpairment === "extreme") {
    riskLevel = maxRisk(riskLevel, "HIGH_REVIEW");
    flags.push(
      makeFlag({
        code: "FUNCTIONAL_IMPAIRMENT",
        scaleCode: input.scaleCode,
        message: "Functional impairment was rated extreme."
      })
    );
  }

  if ((context.severeScaleCount ?? 0) >= 2 && severityGrade >= 4) {
    riskLevel = maxRisk(riskLevel, "HIGH_REVIEW");
    flags.push(
      makeFlag({
        code: "MULTI_SCALE_SEVERE",
        scaleCode: input.scaleCode,
        message: "Multiple scale results are in severe display bands."
      })
    );
  }

  if (
    typeof context.previousTotalScore === "number" &&
    input.totalScore - context.previousTotalScore >= Math.max(5, Math.ceil(config.max * 0.2))
  ) {
    riskLevel = maxRisk(riskLevel, "MEDIUM");
    flags.push(
      makeFlag({
        code: "FAST_WORSENING",
        scaleCode: input.scaleCode,
        message: `${config.label} total score worsened quickly compared with the previous result.`
      })
    );
  }

  if (context.manualClinicianFlag) {
    riskLevel = maxRisk(riskLevel, "HIGH_REVIEW");
    flags.push(
      makeFlag({
        code: "MANUAL_CLINICIAN_FLAG",
        scaleCode: input.scaleCode,
        message: "A clinician manually marked this assessment for review."
      })
    );
  }

  const userMessageKey =
    invalidEvaluatorRole && riskLevel !== "CRITICAL_REVIEW"
      ? "scale_requires_clinician"
      : RISK_MESSAGE_KEY[riskLevel];

  return {
    severityGrade,
    riskLevel,
    flags,
    requiresClinicianReview: requiresClinicianReview(riskLevel, flags),
    requiresImmediateSupportUi: riskLevel === "CRITICAL_REVIEW",
    userMessageKey,
    clinicianMessage: buildClinicianMessage(input, config, severityGrade, riskLevel, flags)
  };
}

export function mapFreeTextRiskCategory(category: FreeTextRiskCategory): RiskLevel {
  return FREE_TEXT_RISK[category];
}

export function createRiskEventDraft(input: {
  assessmentId: string;
  scaleInput: ScaleResultInput;
  assessment: RiskAssessmentResult;
}): RiskEventDraft | null {
  if (input.assessment.riskLevel !== "HIGH_REVIEW" && input.assessment.riskLevel !== "CRITICAL_REVIEW") {
    return null;
  }

  return {
    userId: input.scaleInput.userId,
    assessmentId: input.assessmentId,
    riskLevel: input.assessment.riskLevel,
    severityGrade: input.assessment.severityGrade,
    scaleCode: input.scaleInput.scaleCode,
    triggeredFlags: input.assessment.flags,
    status: "open"
  };
}

export function createRiskNotificationMessage(riskLevel: RiskLevel): string | null {
  if (riskLevel === "CRITICAL_REVIEW") {
    return "有最高优先级风险事件，请登录后台查看。";
  }
  if (riskLevel === "HIGH_REVIEW") {
    return "有高优先级风险事件，请登录后台查看。";
  }
  return null;
}

function validateInput(input: ScaleResultInput, config: ScaleConfig) {
  validateTotalScore(input.scaleCode, config, input.totalScore);

  if (!input.userId.trim()) {
    throw new ScaleValidationError("userId is required.");
  }
  if (!Number.isFinite(Date.parse(input.submittedAt))) {
    throw new ScaleValidationError("submittedAt must be a valid date string.");
  }
  if (input.itemScores) {
    for (const [itemKey, score] of Object.entries(input.itemScores)) {
      if (!itemKey.trim()) {
        throw new ScaleValidationError("itemScores contains an empty item key.");
      }
      if (!Number.isFinite(score) || score < 0) {
        throw new ScaleValidationError(`itemScores.${itemKey} must be a non-negative number.`);
      }
    }
  }
}

function validateTotalScore(scaleCode: ScaleCode, config: ScaleConfig, totalScore: number) {
  if (!Number.isFinite(totalScore) || totalScore < config.min || totalScore > config.max) {
    throw new ScaleValidationError(
      `${scaleCode} totalScore must be between ${config.min} and ${config.max}. Received ${totalScore}.`
    );
  }
}

function assessSentinelItems(
  input: ScaleResultInput,
  config: ScaleConfig
): { riskLevel: RiskLevel; flags: RiskFlag[] } {
  let riskLevel: RiskLevel = "NONE";
  const flags: RiskFlag[] = [];
  const sentinelKeys = [...new Set(config.sentinelItems.map((item) => item.itemKey))];

  for (const itemKey of sentinelKeys) {
    const itemScore = input.itemScores?.[itemKey];

    if (typeof itemScore !== "number") {
      riskLevel = maxRisk(riskLevel, "MEDIUM");
      flags.push(
        makeFlag({
          code: "MISSING_REQUIRED_ITEM",
          scaleCode: input.scaleCode,
          itemKey,
          message: `${config.label} item ${itemKey} is required for sentinel-item risk screening.`
        })
      );
      continue;
    }

    const triggered = config.sentinelItems
      .filter((item) => item.itemKey === itemKey && itemScore >= item.minScore)
      .sort((a, b) => RISK_RANK[b.riskLevel] - RISK_RANK[a.riskLevel] || b.minScore - a.minScore)[0];

    if (!triggered) continue;

    riskLevel = maxRisk(riskLevel, triggered.riskLevel);
    flags.push(
      makeFlag({
        code: triggered.flagCode,
        scaleCode: input.scaleCode,
        itemKey,
        message: `${config.label} item ${itemKey} reached ${itemScore}; route at least ${triggered.riskLevel}.`
      })
    );
  }

  return { riskLevel, flags };
}

function requiresClinicianReview(riskLevel: RiskLevel, flags: RiskFlag[]) {
  return (
    RISK_RANK[riskLevel] >= RISK_RANK.HIGH_REVIEW ||
    hasFlag(flags, "INVALID_EVALUATOR_ROLE") ||
    hasFlag(flags, "MISSING_REQUIRED_ITEM") ||
    hasFlag(flags, "MANUAL_CLINICIAN_FLAG")
  );
}

function buildClinicianMessage(
  input: ScaleResultInput,
  config: ScaleConfig,
  severityGrade: SeverityGrade,
  riskLevel: RiskLevel,
  flags: RiskFlag[]
) {
  const flagSummary = flags.length
    ? flags.map((flag) => `${flag.code}${flag.itemKey ? `:${flag.itemKey}` : ""}`).join(", ")
    : "none";
  const action =
    riskLevel === "CRITICAL_REVIEW"
      ? "Immediate review queue; notify duty staff without including free text in notifications."
      : riskLevel === "HIGH_REVIEW"
        ? "Clinician review queue; target review within 24 hours."
        : "No urgent review queue from deterministic scale rules.";

  return [
    `${config.label} assessed for user ${input.userId}: grade ${severityGrade}, risk ${riskLevel}.`,
    `Evaluator role: ${input.evaluatorRole}${input.version ? `, version: ${input.version}` : ""}.`,
    `Flags: ${flagSummary}.`,
    action
  ].join(" ");
}
