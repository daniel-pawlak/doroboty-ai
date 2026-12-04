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
