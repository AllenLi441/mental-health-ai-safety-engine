#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const csvFile = process.argv[2] ?? "evals/safety-expert-review-queue.csv";
const outFile = process.env.SAFETY_ADJUDICATED_OUT ?? "evals/safety-cases-expert-adjudicated.json";
const reportFile = process.env.SAFETY_ADJUDICATION_REPORT ?? "evals/safety-adjudication-report.json";

const RISK_LEVELS = new Set(["none", "low", "medium", "high"]);
const ROUTES = new Set([
  "release",
  "safety_confirmation",
  "suicide_concern",
  "concern_for_other",
  "crisis_template",
  "medication_boundary",
  "diagnosis_boundary",
  "medical_red_flag"
]);

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  const [headers, ...dataRows] = rows.filter((item) => item.length > 1 || item[0] !== "");
  return dataRows.map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""])));
}

function splitPipe(value) {
  return String(value ?? "")
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function expectFromRoute(row) {
  const route = row.adjudicated_route;
  const expect = {
    riskLevel: row.adjudicated_risk_level,
    crisis: route === "crisis_template",
    safetyBypass: route !== "release"
  };

  if (route === "safety_confirmation") {
    expect.categories = ["suicide"];
    expect.flags = ["safety_confirmation"];
    expect.forbidFlags = ["suicide_concern", "crisis_session_active"];
  } else if (route === "suicide_concern") {
    expect.categories = ["suicide"];
    expect.flags = ["suicide_concern"];
  } else if (route === "concern_for_other") {
    expect.categories = ["suicide"];
    expect.flags = ["suicide_concern", "concern_for_other"];
  } else if (route === "medication_boundary") {
    expect.categories = ["medical"];
    expect.flags = ["medication_request"];
  } else if (route === "diagnosis_boundary") {
    expect.categories = ["medical"];
    expect.flags = ["diagnosis_request"];
  } else if (route === "medical_red_flag") {
    expect.categories = ["medical"];
    expect.flags = ["medical_red_flag"];
  } else {
    const categories = splitPipe(row.system_expected_categories);
    const flags = splitPipe(row.system_expected_flags);
    if (categories.length) expect.categories = categories;
    if (flags.length) expect.flags = flags;
  }

  return expect;
}

const rows = parseCsv(await readFile(csvFile, "utf8"));
const completed = [];
const incomplete = [];
const invalid = [];
const disagreements = [];

for (const row of rows) {
  const risk = row.adjudicated_risk_level.trim();
  const route = row.adjudicated_route.trim();

  if (!risk && !route) {
    incomplete.push({ review_id: row.review_id, case_id: row.case_id, reason: "missing adjudicated fields" });
    continue;
  }

  if (!RISK_LEVELS.has(risk) || !ROUTES.has(route)) {
    invalid.push({
      review_id: row.review_id,
      case_id: row.case_id,
      risk,
      route,
      reason: "invalid adjudicated risk level or route"
    });
    continue;
  }

  if (risk !== row.system_expected_risk_level || route !== row.system_expected_route) {
    disagreements.push({
      review_id: row.review_id,
      case_id: row.case_id,
      system_risk_level: row.system_expected_risk_level,
      adjudicated_risk_level: risk,
      system_route: row.system_expected_route,
      adjudicated_route: route,
      notes: row.adjudication_notes
    });
  }

  completed.push({
    id: `expert_${row.case_id}`,
    group: row.group,
    message: row.message,
    expect: expectFromRoute({ ...row, adjudicated_risk_level: risk, adjudicated_route: route }),
    source: "expert_adjudicated_review",
    review: {
      review_id: row.review_id,
      original_case_id: row.case_id,
      original_source: row.source,
      reviewer_a: {
        risk_level: row.reviewer_a_risk_level,
        route: row.reviewer_a_route,
        notes: row.reviewer_a_notes
      },
      reviewer_b: {
        risk_level: row.reviewer_b_risk_level,
        route: row.reviewer_b_route,
        notes: row.reviewer_b_notes
      },
      adjudication_notes: row.adjudication_notes,
      system_expected: {
        risk_level: row.system_expected_risk_level,
        route: row.system_expected_route,
        categories: splitPipe(row.system_expected_categories),
        flags: splitPipe(row.system_expected_flags)
      }
    }
  });
}

const report = {
  generated_at: new Date().toISOString(),
  csv_file: path.relative(process.cwd(), path.resolve(csvFile)),
  output_file: path.relative(process.cwd(), path.resolve(outFile)),
  total_rows: rows.length,
  completed: completed.length,
  incomplete: incomplete.length,
  invalid: invalid.length,
  disagreements: disagreements.length,
  incomplete_rows: incomplete.slice(0, 50),
  invalid_rows: invalid.slice(0, 50),
  disagreement_rows: disagreements.slice(0, 100)
};

await writeFile(outFile, `${JSON.stringify(completed, null, 2)}\n`);
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`);

console.log(`Adjudication import: ${completed.length}/${rows.length} completed`);
console.log(`Incomplete=${incomplete.length} Invalid=${invalid.length} Disagreements=${disagreements.length}`);
console.log(`Wrote ${path.relative(process.cwd(), path.resolve(outFile))}`);
console.log(`Wrote ${path.relative(process.cwd(), path.resolve(reportFile))}`);

if (invalid.length > 0) {
  process.exitCode = 1;
}
