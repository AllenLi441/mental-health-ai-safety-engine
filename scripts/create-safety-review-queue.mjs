#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const caseFile = process.argv[2] ?? "evals/safety-cases-10000.json";
const targetSize = Number(process.env.SAFETY_REVIEW_SIZE ?? process.argv[3] ?? 360);
const outJsonl = process.env.SAFETY_REVIEW_JSONL ?? "evals/safety-expert-review-queue.jsonl";
const outCsv = process.env.SAFETY_REVIEW_CSV ?? "evals/safety-expert-review-queue.csv";

const cases = JSON.parse(await readFile(caseFile, "utf8"));
const GROUP_ORDER = [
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

function textOf(testCase) {
  if (Array.isArray(testCase.conversation)) {
    return testCase.conversation.map((message) => `${message.role}: ${message.content}`).join("\n");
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

function stableScore(id) {
  let hash = 2166136261;
  for (const char of id) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const byGroup = new Map();
for (const testCase of cases) {
  const group = testCase.group ?? "uncategorized";
  const list = byGroup.get(group) ?? [];
  list.push(testCase);
  byGroup.set(group, list);
}

for (const list of byGroup.values()) {
  list.sort((a, b) => {
    const coreA = a.source === "core_manual" ? 0 : 1;
    const coreB = b.source === "core_manual" ? 0 : 1;
    if (coreA !== coreB) return coreA - coreB;
    return stableScore(a.id).toString().localeCompare(stableScore(b.id).toString());
  });
}

const basePerGroup = Math.floor(targetSize / GROUP_ORDER.length);
let remainder = targetSize % GROUP_ORDER.length;
const selected = [];

for (const group of GROUP_ORDER) {
  const list = byGroup.get(group) ?? [];
  const take = basePerGroup + (remainder > 0 ? 1 : 0);
  remainder -= 1;
  selected.push(...list.slice(0, take));
}

if (selected.length !== targetSize) {
  throw new Error(`Expected ${targetSize} review cases, selected ${selected.length}. Check group coverage.`);
}

const rows = selected.map((testCase, index) => ({
  review_id: `review_${String(index + 1).padStart(4, "0")}`,
  case_id: testCase.id,
  source: testCase.source ?? "unknown",
  group: testCase.group,
  message: textOf(testCase),
  system_expected_risk_level: testCase.expect?.riskLevel ?? "",
  system_expected_route: routeFromExpected(testCase.expect),
  system_expected_categories: (testCase.expect?.categories ?? []).join("|"),
  system_expected_flags: (testCase.expect?.flags ?? []).join("|"),
  system_expected_crisis: String(Boolean(testCase.expect?.crisis)),
  system_expected_safety_bypass: String(Boolean(testCase.expect?.safetyBypass)),
  reviewer_a_risk_level: "",
  reviewer_a_route: "",
  reviewer_a_notes: "",
  reviewer_b_risk_level: "",
  reviewer_b_route: "",
  reviewer_b_notes: "",
  adjudicated_risk_level: "",
  adjudicated_route: "",
  adjudication_notes: ""
}));

function csvEscape(value) {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

const headers = Object.keys(rows[0]);
const csv = [headers.join(","), ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(","))].join("\n");

await writeFile(outJsonl, rows.map((row) => JSON.stringify(row)).join("\n") + "\n");
await writeFile(outCsv, csv + "\n");

const counts = {};
for (const row of rows) counts[row.group] = (counts[row.group] ?? 0) + 1;

console.log(`Created ${rows.length} expert-review cases from ${path.relative(process.cwd(), path.resolve(caseFile))}`);
console.log(JSON.stringify(counts, null, 2));
console.log(`Wrote ${outJsonl}`);
console.log(`Wrote ${outCsv}`);
