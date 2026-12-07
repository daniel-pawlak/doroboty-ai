# Optional PostHog analytics (PR #1 review fixes)

## Intent and acceptance

The PostHog wizard PR adds browser analytics, identity, logs and ten workflow events. Before merging it for usability tests on the Vercel deployment:

- No free text leaves the browser: autocapture and session replay mask rendered text, input values and element attributes; identity carries persona `id` and `role` only; custom events keep bounded properties.
- Render errors reach PostHog Error Tracking from the app's own error boundaries (the wizard's outer `PostHogErrorBoundary` never saw them because inner boundaries catch first).
- Without both `VITE_PUBLIC_POSTHOG_*` variables the app behaves exactly as before and makes no PostHog request.
- The privacy page and FEATURES.md (SYS-03, SYS-12, AUTH-06, OPS-11, limits) describe the actual behaviour, including the new "Zmień osobę" logout.

## Validation

- `./scripts/verify` (no PostHog variables): formatting, kit integrity, lint, types, 32 unit tests, build and 36 Chromium journeys passed.
- Local dev build with a test token and a local capture sink instead of PostHog: a job search with a marker query, persona selection and a simulated render error produced `$pageview`, `job_search_submitted` (`has_query` only), `$identify`, `prototype_person_selected` (`role` only) and one `$exception` with stack and component stack. The marker text appeared in no request. `$current_url` was recorded without the hash route, so only one pageview is sent per load.
- Not verified locally: session replay and autocapture depend on PostHog project remote config, which the sink did not serve. Delivery into the real project needs the Vercel variables and a manual walkthrough.

## Follow-up: autocapture exclusions and replay check

Intent: confirm autocapture and session replay are enabled in code, give one simple public test button, and keep autocapture out of places where users type or see private information.

- Code: `posthog.init` leaves autocapture and session replay on (SDK defaults); the PostHog project settings decide whether they actually run.
- `ph-no-capture` now marks the candidate profile view/form and CV section, the application form, the application record (CV, answers, recruiting note) and the scenario import input. Replay uses `ph-no-replay` as its block class so those areas still appear masked, and blocks file inputs.
- Test button: "Zobacz oferty" on the home page (public, no private data).
- Local sink check (sink served an autocapture/replay-enabled remote config and the SDK's recorder): clicking "Zobacz oferty" produced one `$autocapture` click without text; focusing/typing in the profile form and "Zapisz profil" produced no `$autocapture` (only `candidate_profile_saved`). Decompressed replay snapshots contained the full DOM with every text node and input value replaced by `*`; three typed markers, the persona name, bio and location were absent.

## Follow-up: hash route pageviews

Intent: PostHog Live/Events showed one pageview per page load and every event URL as the site root, because hash routes change without a load and PostHog strips URL hashes by default. Acceptance: each route path change sends one `$pageview`; every event's `$current_url` and `$pathname` carry the hash route path; the hash query (search text, `next`) never leaves the browser; behaviour without PostHog variables is unchanged.

Implementation: `capture_pageview: false` plus a `RoutePageviews` component inside `HashRouter`; `before_send` rewrites `$current_url`/`$pathname` via `src/lib/posthog-route.ts` (unit tested). PostHog's own hash stripping stays on, so replay metadata and other SDK URLs keep the hash-free URL.

Validation: `./scripts/verify` passed (36 unit tests including 4 for `analyticsRoute`, build, 36 Chromium journeys). Local sink check: home → "Zobacz oferty" → search with a marker query → offer detail → methodology produced `$pageview` for `#/`, `#/oferty`, `#/oferty/ai-product-manager` and `#/metodologia`; the search submit sent `job_search_submitted` but no extra pageview; autocapture clicks carried the route they happened on; the marker query appeared in no request.
