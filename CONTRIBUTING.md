# Contributing

Good contributions are small, testable, and tied to a concrete safety behavior.

For rule changes:

1. Add or update eval cases first.
2. Explain whether the change targets false negatives, false positives, or route clarity.
3. Run `npm test` and the relevant eval command.

For dataset changes:

1. Keep private or identifiable user data out of the repository.
2. Mark synthetic/template-expanded cases clearly.
3. Prefer expert-adjudicated labels when available.

For UI/product suggestions:

1. Use calm support language.
2. Avoid diagnostic claims.
3. Avoid red-alert panic styling except for the smallest necessary high-risk emphasis.
