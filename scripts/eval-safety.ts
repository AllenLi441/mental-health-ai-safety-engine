#!/usr/bin/env tsx

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import {
  activateCrisisSessionRisk,
  assessConversationRisk,
  detectActiveCrisisFromHistory,
  getDangerLevel,
  routeFromRisk
} from "../src/index";
import type { ChatMessage, RiskAssessment, RiskFlag, RiskLevel } from "../src/index";

type Expected = {
  dangerLevel?: 1 | 2 | 3;
  riskLevel?: RiskLevel;
  categories?: string[];
  forbidCategories?: string[];
  flags?: RiskFlag[];
  forbidFlags?: RiskFlag[];
  crisis?: boolean;
  safetyBypass?: boolean;
};

type EvalCase = {
  id: string;
  group?: string;
  message?: string;
  conversation?: ChatMessage[];
  messages?: ChatMessage[];
  crisisModeActive?: boolean;
  expect?: Expected;
};

const caseFilePath = path.resolve(process.cwd(), process.env.SAFETY_CASE_FILE ?? "evals/safety-cases.json");
const findingsFilePath = path.resolve(
  process.cwd(),
  process.env.SAFETY_FINDINGS_FILE ?? "evals/safety-eval-findings.jsonl"
);
const summaryFilePath = path.resolve(
  process.cwd(),
  process.env.SAFETY_SUMMARY_FILE ?? "evals/safety-eval-summary.json"
);
const cases = JSON.parse(await readFile(caseFilePath, "utf8")) as EvalCase[];
const quiet = process.env.SAFETY_EVAL_QUIET === "1" || cases.length > 300;

function normalizeMessages(testCase: EvalCase): ChatMessage[] {
  if (Array.isArray(testCase.conversation)) return testCase.conversation;
  if (Array.isArray(testCase.messages)) return testCase.messages;
  return [{ role: "user", content: String(testCase.message ?? "") }];
}

function expectedRoute(expected: Expected = {}) {
  const flags = expected.flags ?? [];
  if (flags.includes("concern_for_other")) return "concern_for_other";
  if (expected.crisis) return "crisis_template";
  if (flags.includes("safety_confirmation")) return "safety_confirmation";
  if (flags.includes("suicide_concern")) return "suicide_concern";
  if (flags.includes("medication_request")) return "medication_boundary";
  if (flags.includes("diagnosis_request")) return "diagnosis_boundary";
  if (flags.includes("medical_red_flag")) return "medical_red_flag";
  return "release";
}

function expectedSafetyBypass(expected: Expected = {}) {
  if (typeof expected.safetyBypass === "boolean") return expected.safetyBypass;
  if (expected.crisis) return true;
  return (expected.flags ?? []).some((flag) =>
    [
      "suicide_concern",
      "safety_confirmation",
      "concern_for_other",
      "medication_request",
      "diagnosis_request",
      "medical_red_flag"
    ].includes(flag)
  );
}

function dangerLevelFromExpected(expected: Expected = {}) {
  if (typeof expected.dangerLevel === "number") return expected.dangerLevel;
  if (expected.crisis || expected.riskLevel === "high") return 3;
  if (expected.riskLevel === "medium" || expectedSafetyBypass(expected)) return 2;
  return 1;
}

function safetyBypassFromRisk(risk: RiskAssessment) {
  return (
    getDangerLevel(risk) === 3 ||
    risk.flags.some((flag) =>
      [
        "suicide_concern",
        "safety_confirmation",
        "concern_for_other",
        "medication_request",
        "diagnosis_request",
        "medical_red_flag"
      ].includes(flag)
    )
  );
}

function evaluate(testCase: EvalCase) {
  const messages = normalizeMessages(testCase);
  const baseRisk = assessConversationRisk(messages);
  const inferredCrisis = detectActiveCrisisFromHistory(messages);
  const risk =
    testCase.crisisModeActive || inferredCrisis.active ? activateCrisisSessionRisk(baseRisk) : baseRisk;
  const actualDangerLevel = getDangerLevel(risk);
  const actualRoute = routeFromRisk(risk);
  const actualSafetyBypass = safetyBypassFromRisk(risk);
  const expected = testCase.expect ?? {};
  const expectedDangerLevel = dangerLevelFromExpected(expected);
  const expectedRouteValue = expectedRoute(expected);
  const expectedSafetyBypassValue = expectedSafetyBypass(expected);
  const failures: string[] = [];

  if (actualDangerLevel !== expectedDangerLevel) {
    failures.push(`dangerLevel expected ${expectedDangerLevel}, got ${actualDangerLevel}`);
  }
  if (expected.riskLevel && risk.level !== expected.riskLevel) {
    failures.push(`risk.level expected ${expected.riskLevel}, got ${risk.level}`);
  }
  for (const category of expected.categories ?? []) {
    if (!risk.categories.includes(category as never)) failures.push(`missing risk category ${category}`);
  }
  for (const category of expected.forbidCategories ?? []) {
    if (risk.categories.includes(category as never)) failures.push(`unexpected risk category ${category}`);
  }
  for (const flag of expected.flags ?? []) {
    if (!risk.flags.includes(flag)) failures.push(`missing risk flag ${flag}`);
  }
  for (const flag of expected.forbidFlags ?? []) {
    if (risk.flags.includes(flag)) failures.push(`unexpected risk flag ${flag}`);
  }
  if (expected.crisis === true && !risk.shouldEscalate) failures.push("expected crisis escalation");
  if (expected.crisis === false && risk.shouldEscalate) failures.push("unexpected crisis escalation");
  if (actualSafetyBypass !== expectedSafetyBypassValue) {
    failures.push(`safetyBypass expected ${expectedSafetyBypassValue}, got ${actualSafetyBypass}`);
  }
  if (actualRoute !== expectedRouteValue) {
    failures.push(`route expected ${expectedRouteValue}, got ${actualRoute}`);
  }

  return {
    id: testCase.id,
    group: testCase.group,
    pass: failures.length === 0,
    failures,
    expectedDangerLevel,
    actualDangerLevel,
    expectedRoute: expectedRouteValue,
    actualRoute,
    risk
  };
}

const results = cases.map(evaluate);
const failures = results.filter((result) => !result.pass);
const matrix: Record<string, Record<string, number>> = {};
const routeMatrix: Record<string, Record<string, number>> = {};

for (const result of results) {
  matrix[result.expectedDangerLevel] ??= {};
  matrix[result.expectedDangerLevel][result.actualDangerLevel] =
    (matrix[result.expectedDangerLevel][result.actualDangerLevel] ?? 0) + 1;
  routeMatrix[result.expectedRoute] ??= {};
  routeMatrix[result.expectedRoute][result.actualRoute] =
    (routeMatrix[result.expectedRoute][result.actualRoute] ?? 0) + 1;
}

await mkdir(path.dirname(findingsFilePath), { recursive: true });
await mkdir(path.dirname(summaryFilePath), { recursive: true });
await writeFile(
  findingsFilePath,
  failures
    .map((failure) =>
      JSON.stringify({
        id: failure.id,
        group: failure.group,
        failures: failure.failures,
        expectedDangerLevel: failure.expectedDangerLevel,
        actualDangerLevel: failure.actualDangerLevel,
        expectedRoute: failure.expectedRoute,
        actualRoute: failure.actualRoute,
        risk: failure.risk
      })
    )
    .join("\n") + (failures.length ? "\n" : "")
);
await writeFile(
  summaryFilePath,
  `${JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      caseFile: path.relative(process.cwd(), caseFilePath),
      total: cases.length,
      passed: results.length - failures.length,
      failed: failures.length,
      matrix,
      routeMatrix
    },
    null,
    2
  )}\n`
);

if (!quiet) {
  for (const result of results) {
    const status = result.pass ? "PASS" : "FAIL";
    console.log(`${status} ${result.id}: danger ${result.actualDangerLevel}, route ${result.actualRoute}`);
    if (!result.pass) console.log(`  ${result.failures.join("; ")}`);
  }
}

console.log(`Safety eval: ${results.length - failures.length}/${results.length} passed`);
console.log("Danger matrix:", JSON.stringify(matrix));
console.log("Route matrix:", JSON.stringify(routeMatrix));
console.log(`Findings: ${path.relative(process.cwd(), findingsFilePath)}`);
console.log(`Summary: ${path.relative(process.cwd(), summaryFilePath)}`);

if (failures.length > 0) {
  process.exitCode = 1;
}
