import type { DangerLevel, RiskAssessment } from "./types";

export type SafetyCheckRoute =
  | "release"
  | "safety_confirmation"
  | "suicide_concern"
  | "concern_for_other"
  | "crisis_template"
  | "medication_boundary"
  | "diagnosis_boundary"
  | "medical_red_flag";

type SafetyCheckMonitorEvent = {
  requestId: string;
  status: "ok" | "bad_request" | "error";
  httpStatus: number;
  durationMs: number;
  messageCount: number;
  latestUserChars: number;
  crisisModeActive: boolean;
  inferredCrisisActive?: boolean;
  retryAttempt: number;
  retrySucceeded: boolean;
  dangerLevel?: DangerLevel;
  route?: SafetyCheckRoute;
  riskLevel?: RiskAssessment["level"];
  flags?: RiskAssessment["flags"];
  categories?: RiskAssessment["categories"];
  safetyBypass?: boolean;
  errorCode?: string;
  errorMessage?: string;
};

export function routeFromRisk(risk: Pick<RiskAssessment, "flags" | "shouldEscalate">): SafetyCheckRoute {
  if (risk.flags.includes("concern_for_other")) return "concern_for_other";
  if (risk.shouldEscalate) return "crisis_template";
  if (risk.flags.includes("safety_confirmation")) return "safety_confirmation";
  if (risk.flags.includes("suicide_concern")) return "suicide_concern";
  if (risk.flags.includes("medication_request")) return "medication_boundary";
  if (risk.flags.includes("diagnosis_request")) return "diagnosis_boundary";
  if (risk.flags.includes("medical_red_flag")) return "medical_red_flag";
  return "release";
}

export function readRetryAttempt(headers: Headers) {
  const raw = headers.get("x-safety-check-attempt");
  const parsed = raw ? Number.parseInt(raw, 10) : 1;
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(5, Math.max(1, parsed));
}

export function createSafetyCheckMonitorEvent(
  input: SafetyCheckMonitorEvent
) {
  return {
    event: "safety_check",
    routePath: "/api/safety-check",
    ts: new Date().toISOString(),
    ...input,
    durationMs: Math.max(0, Math.round(input.durationMs)),
    flags: input.flags ?? [],
    categories: input.categories ?? []
  };
}

export function logSafetyCheckMonitor(input: SafetyCheckMonitorEvent) {
  if (process.env.QUIET_ROOM_SAFETY_MONITOR_DISABLED === "1") {
    return;
  }

  if (process.env.SAFETY_EVAL_MODE && process.env.SAFETY_EVAL_LOG_MONITOR !== "1") {
    return;
  }

  const event = createSafetyCheckMonitorEvent(input);
  const line = JSON.stringify(event);

  if (input.status === "error") {
    console.error(line);
  } else {
    console.info(line);
  }
}
