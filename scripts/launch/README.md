# Launch Audit Utilities

These scripts prepare the project for production SEO launch.

## Commands

- npm run audit:launch
  - Runs comprehensive launch audit and writes:
    - reports/launch-audit.json
    - reports/launch-checklist.md

- npm run audit:sitemaps
  - Validates presence and references of sitemap routes.

- npm run audit:schemas
  - Verifies structured data coverage markers via scripts/launch/validate-structured-data.mjs.

- npm run audit:links
  - Verifies static internal links resolve to known routes.

- npm run verify:production
  - Runs typecheck, lint, and build in sequence.

## Notes

- Reports are generated under reports/.
- Use Lighthouse CLI separately for measured CWV and category scores.
