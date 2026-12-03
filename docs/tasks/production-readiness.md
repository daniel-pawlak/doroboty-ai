# Production readiness before Vercel deployment

Slug: `production-readiness`
Created: 2026-12-02
Status: in progress on branch `task/own-contribution-card`, not committed.

## Goal

Prepare the prototype for publication on Vercel as a course project for assessment, with the evidence recorded in `docs/production-readiness.html`.

## Decisions (author, 2026-12-02)

- Hosting: Vercel (GitHub integration, production branch `main`).
- Audience: course assessment; author, instructors and participants.
- Outage owner: the author.
- Problem reports: GitHub issues with the existing Bug template.

## Scope

1. Update vulnerable development dependencies (`npm audit fix`, lockfile only).
2. Document release, smoke check, rollback, outage fallback and limits in `docs/deployment.md`.
3. Point README and the participant guide to the issue template.
4. Re-run the readiness audit.

5. (Approved 2026-12-03, „Yes, fix both”.) Error recovery: an error boundary around the routed page inside the shell (`RouteError`: reload, offers, data settings, issue link) and an outer boundary around provider/router (`AppError`: reload, raw save download). Composed from existing PageTitle-style section, Button and buttonVariants; no new visual family.
6. (Approved 2026-12-03.) Cross-tab saves: the store listens for `storage` events on its key, adopts a valid newer save with a Notice, and keeps local unsaved changes (blocked save or failed write) with export guidance instead.

7. (Approved 2026-12-03, „Yes, pin 24.x”.) Pin `engines.node` to `24.x` so Vercel builds on the same Node major as CI and `.nvmrc`.

## Acceptance

- `npm audit` reports 0 vulnerabilities; `./scripts/verify` passes.
- The readiness report reflects the new evidence and decisions.
- FEATURES.md: SYS-09/SYS-10 updated, SYS-12 added for error recovery.
- E2E: a simulated render failure shows the recovery screen with storage unchanged and settings reachable; a save in one tab is loaded by another, whose next save keeps it.
- UI checked at 1280px and 390px, with keyboard reachability of recovery actions.
