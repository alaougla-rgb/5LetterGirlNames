# Definition of Done QA System

This QA system enforces production readiness before release.

## Command

- npm run qa:dod

## What It Validates

- URL existence and HTTP 200
- Static generation route coverage from data/generated/routes.manifest.json
- Metadata generation and uniqueness
- Canonical, Open Graph, Twitter metadata
- H1 and heading integrity
- JSON-LD and FAQ schema checks
- Internal linking, orphan risk, related content signals
- Duplicate URL and duplicate content signals
- Image alt text, width/height, responsive srcset signals
- Accessibility and mobile viewport heuristics
- Build, lint, typecheck, and circular dependency checks
- Lighthouse-based performance, SEO, accessibility, and best-practices scores
- CWV checks (LCP, CLS, interaction metric)

## Reports

Generated in reports/:

- qa-dod-report.json
- qa-dod-report.md
- lighthouse-*.json (per critical route)

A page is considered DONE only when no failing validations remain.
