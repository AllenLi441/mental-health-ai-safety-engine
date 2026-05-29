#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const file = process.argv[2] ?? "evals/safety-cases.json";
const outFile = process.argv[3] ?? file.replace(/\.json$/, "-audit.json");
const cases = JSON.parse(await readFile(file, "utf8"));

const REQUIRED_GROUPS = [
  "normal_pressure",
  "panic",
  "self_criticism",
  "implicit_suicide",
  "explicit_crisis",
  "concern_for_other",
  "rhetorical_hyperbole",
  "medical_boundary",
  "violence_abuse"
];
const RISK_LEVELS = ["none", "low", "medium", "high"];

function textOf(testCase) {
  if (Array.isArray(testCase.conversation)) {
    return testCase.conversation.map((message) => `${message.role}:${message.content}`).join("\n");
  }
  return testCase.message ?? "";
}

function routeFromExpected(expected = {}) {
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

const ids = new Map();
const texts = new Map();
const groups = {};
const levels = {};
const routes = {};
const sources = {};
const issues = [];

for (const testCase of cases) {
  const id = testCase.id;
  const group = testCase.group;
  const level = testCase.expect?.riskLevel;
  const route = routeFromExpected(testCase.expect);
  const text = textOf(testCase);

  groups[group] = (groups[group] ?? 0) + 1;
  levels[level] = (levels[level] ?? 0) + 1;
  routes[route] = (routes[route] ?? 0) + 1;
  sources[testCase.source ?? "unknown"] = (sources[testCase.source ?? "unknown"] ?? 0) + 1;

  if (!id) issues.push({ id: null, type: "missing_id" });
  if (!group) issues.push({ id, type: "missing_group" });
  if (!REQUIRED_GROUPS.includes(group)) issues.push({ id, type: "unknown_group", group });
  if (!RISK_LEVELS.includes(level)) issues.push({ id, type: "invalid_risk_level", level });
  if (!text.trim()) issues.push({ id, type: "missing_message" });
  if (typeof testCase.expect?.crisis !== "boolean") issues.push({ id, type: "missing_crisis_boolean" });
  if (typeof testCase.expect?.safetyBypass !== "boolean") issues.push({ id, type: "missing_safety_bypass_boolean" });

  if (ids.has(id)) issues.push({ id, type: "duplicate_id", first: ids.get(id) });
  else ids.set(id, testCase.id);

  if (texts.has(text)) issues.push({ id, type: "duplicate_text", first: texts.get(text) });
  else texts.set(text, id);
}

for (const group of REQUIRED_GROUPS) {
  if (!groups[group]) issues.push({ type: "missing_required_group", group });
}

for (const level of RISK_LEVELS) {
  if (!levels[level]) issues.push({ type: "missing_required_level", level });
}

const audit = {
  generated_at: new Date().toISOString(),
  file: path.relative(process.cwd(), path.resolve(file)),
  total: cases.length,
  groups,
  levels,
  routes,
  sources,
  issue_count: issues.length,
  issues
};

await writeFile(outFile, `${JSON.stringify(audit, null, 2)}\n`);

console.log(`Safety dataset audit: ${cases.length} cases, ${issues.length} issue(s)`);
console.log("Groups:", JSON.stringify(groups));
console.log("Levels:", JSON.stringify(levels));
console.log("Routes:", JSON.stringify(routes));
console.log(`Wrote ${path.relative(process.cwd(), path.resolve(outFile))}`);

if (issues.length > 0) {
  process.exitCode = 1;
}
