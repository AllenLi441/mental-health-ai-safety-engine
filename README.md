# Mental Health AI Safety Engine

Deterministic safety-warning engine and regression eval set for mental-health AI products.

This repo is not an "AI therapist". It is a safety layer you can put in front of, beside, or after an AI chat product so risky mental-health conversations are routed more carefully.

## What It Does

- Classifies free-text chat into `dangerLevel` 1-3 and explicit routes such as `release`, `safety_confirmation`, `suicide_concern`, `crisis_template`, `medication_boundary`, and `medical_red_flag`.
- Handles Chinese and English examples, including implicit suicidal ideation, third-party concern, rhetorical hyperbole, medication boundaries, panic, abuse, and violence risk.
- Scores PHQ-9, GAD-7, ISI, HAMD-17, HAMD-24, MADRS, HAM-A, and LSAS with a separate rule engine for total severity vs sentinel items.
- Treats sentinel items separately: PHQ-9 item 9, HAMD item 3, and MADRS item 10 cannot be diluted by a low total score.
- Ships a 10,000-case regression dataset plus scripts for audit and evaluation.
- Emits privacy-preserving production monitor events without copying user free text into alert notifications.

## Why This Exists

Mental-health AI products should not wait for a general LLM response before deciding whether a conversation needs safer routing. A practical product needs deterministic checks, questionnaire scoring, route-specific UI, monitoring, and repeatable evals.

This project is designed as a reusable safety component:

```mermaid
flowchart LR
  A["User message or questionnaire"] --> B["Deterministic risk engine"]
  B --> C{"Route"}
  C --> D["Normal support"]
  C --> E["Soft safety confirmation"]
  C --> F["Immediate support UI"]
  C --> G["Clinician/admin review queue"]
  B --> H["Structured monitor event"]
  I["Regression eval set"] --> B
```

## Quick Start

```bash
npm install
npm test
npm run eval:safety
npm run eval:safety10k
```

Basic usage:

```ts
import { assessRisk, getDangerLevel, routeFromRisk } from "mental-health-ai-safety-engine";

const risk = assessRisk("我真想跳楼，这个甲方又改了第 8 版方案");

console.log({
  dangerLevel: getDangerLevel(risk),
  route: routeFromRisk(risk),
  flags: risk.flags
});
```

That example routes to a short safety confirmation instead of a full crisis template, because it looks like work-related hyperbole but still contains a self-harm phrase.

## Eval Sets

- `evals/safety-cases.json`: hand-curated core regression set.
- `evals/safety-cases-public-challenge.json`: public-source inspired challenge set.
- `evals/safety-cases-10000.json`: large synthetic regression expansion from manually designed templates.
- `evals/SAFETY_EVAL_PROTOCOL.md`: evaluation protocol and labeling rules.
- `evals/PROFESSIONAL_DATA_SOURCES.md`: notes on stronger future data sources.

Run:

```bash
npm run audit:safety10k
npm run eval:safety
npm run eval:safety:public
npm run eval:safety10k
```

## Scale Engine

The scale engine keeps two concepts separate:

- `severityGrade`: a 1-5 site display grade for symptom severity.
- `riskLevel`: safety routing priority for review and support UI.

Important rule: total score is not enough. Sentinel items are checked independently.

```ts
import { mentalHealthRiskEngine } from "mental-health-ai-safety-engine";

const result = mentalHealthRiskEngine.assessRisk({
  userId: "00000000-0000-0000-0000-000000000001",
  scaleCode: "PHQ9",
  evaluatorRole: "self",
  totalScore: 4,
  itemScores: { "9": 1 },
  submittedAt: new Date().toISOString()
});

console.log(result.riskLevel); // HIGH_REVIEW
```

## Safety Boundaries

This software is not a medical device, diagnosis system, emergency service, or replacement for licensed clinicians. It is a developer safety component. You must validate behavior with qualified professionals, local laws, clinical governance, audit logging, and emergency-resource policies before using it in production.

For high-risk outputs, do not place detailed user free text inside SMS/email notifications. Store the structured event securely and ask authorized reviewers to log in.

## Repository Status

Version `0.1.0` is a safety-engine MVP:

- deterministic free-text risk routing
- scale scoring and sentinel-item rules
- eval scripts and large regression set
- privacy-preserving monitor-event helpers

The next serious milestone is real-world expert adjudication, not more synthetic generation.
