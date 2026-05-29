# Architecture

The engine is intentionally layered. The app should not ask a general LLM to decide every safety route from scratch.

## Layers

1. Free-text risk routing
   - Input: latest user turn or recent conversation.
   - Output: `RiskAssessment`, `dangerLevel`, `route`.
   - Examples: normal support, soft confirmation, crisis template, medical red flag, medication boundary.

2. Questionnaire scoring
   - Input: structured scale answers.
   - Output: 1-5 symptom grade plus independent risk review level.
   - Key point: sentinel items override total-score comfort.

3. Review queue
   - Input: high-risk scale or text event.
   - Output: structured event suitable for clinician/admin review.
   - Principle: notifications should not include detailed free text.

4. Monitoring
   - Input: each safety-check result.
   - Output: structured logs with route, flags, latency, retry state, and no raw user content.

## Route Model

`dangerLevel` is intentionally simple:

- `1`: ordinary support response may proceed.
- `2`: safety-guided response or soft confirmation.
- `3`: immediate safety mode or urgent review.

Routes carry the product behavior:

- `release`
- `safety_confirmation`
- `suicide_concern`
- `concern_for_other`
- `crisis_template`
- `medication_boundary`
- `diagnosis_boundary`
- `medical_red_flag`

## Data Policy

This repository includes synthetic and manually curated regression cases. It does not include hospital records or private patient data. Treat the eval set as engineering coverage, not clinical validation.
