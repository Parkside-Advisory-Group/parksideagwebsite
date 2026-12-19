# AGENTS.md

These instructions apply to all code generation, refactoring, and review work in this repository.

## Engineering Standards

- Follow Apple HIG principles for user experience: clear hierarchy, accessible controls, Dynamic Type-friendly sizing, and visible interaction feedback.
- Follow Google style guidance: readable names, single-responsibility functions, and clear public comments for exported classes/functions where behavior is not obvious.
- Follow Airbnb React/TypeScript conventions: functional components, hooks where needed, explicit interfaces, and no `any`.
- Follow Microsoft REST guidance for APIs: version intentionally when externalized, use standard status codes, and return actionable errors.
- Follow AWS-style security posture: no hardcoded secrets, environment variables for credentials, validation on client and server, and graceful failure for external calls.

## Project Rules

- `current-site/` was intentionally removed after the Snapshot-funnel clean sweep; use `source-docs/` and current app code as references.
- Treat `source-docs/` as the brand source of truth. The actual folder is `source-docs/guidelines/`.
- Do not publicly describe Parkside as small, solo, boutique, freelancer, side project, beta, experimental, or new.
- Publish the approved offer ladder (Dec 9, 2026) as ranges from `lib/content.ts`: Stall Check and Security Check free, Blueprint $1,500–$3,000 (the two-map mapping engagement, credited; re-priced Dec 12, 2026, pending owner OK), First Workflow $4,000–$8,000 fixed, Keep Running $1,000–$2,500/month, Done-for-you Build $15,000–$40,000 per 90 days. Do not invent other prices.
- The method is "Map, Cut, Chase, Check" (the Owned Workflow): fix the process before adding AI. Keep site copy short; mapping depth lives in sales and delivery materials. No borrowed jargon, scale claims, fake scarcity, invented stats, or testimonials; examples stay labeled illustrative.
- The free Stall Check (`lib/stall-check/engine.ts`) is rules-based. It must work with no model or API key and must not send answers anywhere until the visitor books.
- Do not promise exact savings or guaranteed technical feasibility.
- Keep implementation practical and launchable; avoid admin portals, dashboards, auth, payments, or CRM complexity until requested.

## Completion Checks

- No magic numbers or hardcoded business logic where a named constant is more readable.
- Logic is DRY at the appropriate scope.
- UI feels premium, clear, native, and accessible.
- Intake prevents empty submissions, pricing promises beyond the published ranges, and credential requests.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
