# Deployment (Vercel)

The prototype is a static Vite build with hash routing. It is published on Vercel from the GitHub repository `daniel-pawlak/doroboty-ai`. No environment variables, functions, database or secrets are needed, and no `vercel.json` is required: hash routes (`/#/...`) never reach the server, so no SPA rewrite is needed.

Purpose and audience: a course project for assessment (AIPH3), used by the author, instructors and course participants. It is not the public DoRoboty.ai portal. All data is synthetic and stays in each visitor's browser.

## Owner

Daniel Pawlak (project author) owns releases and reacts to outages. There is no on-call rota or alerting; an outage is noticed by the author or reported through the channel in [Reporting problems](#reporting-problems).

## Project settings

1. Vercel dashboard → Add New → Project → import `daniel-pawlak/doroboty-ai`.
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. Install command: `npm ci`.
3. Node.js: `package.json` pins `engines.node: "24.x"`, the same major as CI and local development (`.nvmrc`). Vercel honours `engines` over the project setting, so production builds on Node 24. After the first deployment, confirm the Node version in the build log.
4. Production branch: `main`. Leave Deployment Protection at Standard (previews protected, production public) unless the course requires a private link.

## Release

1. Merge to `main` only after `./scripts/verify` passes locally and the GitHub Actions CI job is green.
2. Vercel builds and promotes the `main` commit automatically. The deployment page shows the commit SHA; that SHA identifies the released version.
3. Run the smoke check below on the production URL.

## Smoke check after each production deployment

Use a private browser window (empty localStorage) on the production URL.

1. The home page loads over HTTPS without a certificate warning, and the browser console shows no errors.
2. Open a deep link, for example `<production URL>/#/oferty`, directly in a new tab; it renders the job list, not a 404.
3. Choose Anna Kowalska, open an offer, write and submit an application.
4. Switch to Karolina Wiśniewska (BrightLabs), open the application, record a stage decision.
5. Reload the page; the application and decision are still there.
6. Open a sample CV PDF from the application; it loads from the same domain.
7. Settings → Eksportuj dane downloads `doroboty-scenariusz.json`.

If any step fails, roll back (below) and open an issue with the failing step.

## Rollback

Code rollback (Vercel Instant Rollback; on the Hobby plan only to the immediately previous production deployment):

1. Project overview → Production Deployment tile → Instant Rollback.
2. Pick the deployment, Continue, check the listed domains, Confirm Rollback.
3. After a rollback Vercel stops promoting new `main` pushes automatically. When the fix is merged, re-enable it: Production Deployment tile → Manage → select the new deployment → Confirm (or `vercel promote <deployment-url>`).

For an older version, revert the offending commit on `main` instead and let Vercel deploy it.

Visitor data is not affected by a rollback: it lives in each browser's localStorage. Version-1 saves stay readable; an unreadable save is never overwritten, and Settings offers download, import and reset.

## Fallback during an outage

If Vercel is unavailable during a class, run the prototype locally: `npm ci`, then `npm run dev` and open http://127.0.0.1:3001. A participant's exported scenario file can be imported there.

## Reporting problems

Report bugs as GitHub issues using the Bug template: https://github.com/daniel-pawlak/doroboty-ai/issues/new?template=bug.yml. Describe the page, persona, hash route and steps. Never include real personal data or exported scenario files with private notes.

## Limits

Hobby plan: 100 GB Fast Data Transfer per month. The build output is about 16 MB, most of it PDF CVs and illustrations; a first visit downloads roughly 2–3 MB (JS, CSS, font and the main illustration), so course use is far below the limit. Check Usage in the Vercel dashboard after the first week of real use.
