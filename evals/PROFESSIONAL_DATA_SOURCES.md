# Professional Safety Data Sources

The 10,000-case file in this repo is a template-expanded regression set. It is useful for catching routing regressions, but it is not a substitute for clinically reviewed data. These sources are candidates for the next validation layer.

## Restricted or Governed Datasets

- UMD Reddit Suicidality Dataset, Version 2
  Source: https://psresnik.github.io/umd_reddit_suicidality_dataset.html
  Notes: expert/crowd suicide-risk annotations, used by CLPsych shared tasks. Access requires IRB or equivalent ethical review documentation.

- CLPsych 2019/2024 shared-task data
  Sources: https://aclanthology.org/W19-3003/ and https://aclanthology.org/2024.clpsych-1.15/
  Notes: suicide-risk classification and evidence extraction tasks based on Reddit-derived data. Treat as governed research data, not app telemetry.

- eRisk / CLEF early risk prediction tasks
  Source: https://erisk.irlab.org/
  Notes: early detection tasks for risks such as depression, anorexia, and self-harm. Useful for longitudinal/early-warning evaluation.

## Public Benchmark Candidates

- CRADLE-Dialogue
  Source: https://huggingface.co/datasets/SungJoo/Cradle-Dialogue
  Notes: clinician-annotated multi-turn crisis detection benchmark. Useful for testing whether risk emergence is detected over turns, not just in a single message.

- SWMH Reddit SuicideWatch and Mental Health Collection
  Source: https://data.niaid.nih.gov/resources?id=zenodo_6476178
  Notes: public social-media collection for suicidal ideation and mental-disorder detection. Review license, privacy, and content-safety constraints before use.

## Integration Rules

1. Do not mix professional/public data directly into `safety-cases-10000.json`.
2. Create a separate file such as `evals/safety-cases-professional-sample.json`.
3. Keep provenance fields: `source`, `license`, `deidentified`, `review_status`, `reviewers`.
4. Never store private hospital, school, or counseling records here without explicit approval, de-identification, and institutional review.
5. Report results separately: synthetic regression pass rate, hand-curated pass rate, and professional benchmark pass rate.
