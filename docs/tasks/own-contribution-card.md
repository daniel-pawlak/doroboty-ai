# Own contribution card for employers

Slug: `own-contribution-card`
Created: 2026-11-30
Status: **approved 2026-11-30 („Tak, buduj”), implemented on branch `task/own-contribution-card`, not committed.**

## Goal

A recruiter without AI experience can decide whom to invite to a conversation based on **what the candidate did personally**, not on the Match Score alone. The employer sees the candidate's own-contribution statement, 2–3 questions about it with a cheat sheet, and can record whether the candidate confirmed it.

## Context

- Course quest Case Forge (week 3). Chosen need O01: "the recruiter cannot check before the conversation what the candidate did with AI personally". Chosen solution: P2 – verification questions with a cheat sheet for the recruiter.
- Evidence (synthetic case data, `applications.csv`, 45 000 applications, 2025-11-07 – 2026-06-30): the candidate's own-contribution sentence in the raw answer separates continuation after the first conversation (June 2026, assistant used: 39.6% = 307/775 substantive vs 13.4% = 59/441 peripheral; classification by the analyst, not a data field), while the Match Score does not (77.0 vs 79.8). The writing assistant kept that sentence in only 3 590 of 11 698 applications. Correlation in synthetic data, not proof of effect.
- Interviews: F3 "Nie wiem, jakie pytanie albo materiał pozwoli mi to uczciwie ocenić bez doświadczenia z AI"; F4 "Jeśli widzę tylko 87 punktów, to nadal nie wiem, o co oprzeć następne pytanie"; C4 wants to know who reads what she writes.
- This prototype has **no writing assistant** – candidates write one `answer` directly. So instead of exposing pre-assistant text, the candidate gets a separate, clearly labelled field. Nothing is shown to the employer that the candidate did not knowingly submit.
- Full product reasoning lives outside this repository (author's notes); this file is the durable task record.

## Scope

### Candidate (apply form, `/aplikuj/:slug`)

1. New optional field **„Co zrobiłeś/zrobiłaś sam(a)?”** under the existing answer, with help text: „Jedno–dwa zdania o Twojej części pracy. Pracodawca zobaczy je dokładnie tak, jak je napiszesz, obok odpowiedzi.” Max 600 characters.
2. Stored on the application as `ownContribution` (snapshot, immutable after submission like `answer`).

### Employer – candidate list (`/app/kandydaci`)

3. Each application shows the own-contribution statement (or „Kandydat nie opisał własnego wkładu”) above the summary. Match Score stays, unchanged.
4. Verification status badge when recorded.

### Employer – application detail (`/app/kandydaci/:id`)

5. New section **„Co kandydat zrobił sam”** at the top of the answer tab: the statement in the candidate's words, then 2–3 questions with a cheat sheet (good answer vs warning sign). Questions come from fixed, hand-written templates per job category (Build / Apply / Lead) plus one generic question. No AI generation, labelled „Pytania przygotowane przez DoRoboty.ai dla kategorii …”.
6. Recruiter records **potwierdził / częściowo / nie potwierdził / nie sprawdzono** (default „nie sprawdzono”). Stored as optional `verification` on the application; editable until a terminal stage; visible only in the employer view.

### Test scenario (changed during implementation)

7. Instead of changing the default initial state, an opt-in scenario: Settings → „Wczytaj scenariusz testu” (with confirmation) replaces local data with the default state plus 6 synthetic candidates and 6 submitted applications to **AI Operations Specialist (Apply, BrightLabs)**, and selects Karolina Wiśniewska. Reason: the only Build jobs belong to Northstar (hiring manager persona) and Plain Sight (no employer persona), while the test persona is a recruiter without AI knowledge; an opt-in scenario also keeps the participant baseline, existing tests and the person picker unchanged, and lets each test session start from a clean state. Order and scores: peripheral statements get the highest scores (91, 88, 84), substantive ones lower (79, 76), one candidate without a statement (73).

### Out of scope

- Writing assistant, AI question generation, avatar interviews.
- Sorting or ranking by verification ("Od kogo zacząć" list) – possible follow-up after the first real-person test.
- Any change to Match Score logic.
- Candidate-side visibility of the employer's verification mark.

## Data and compatibility

- `applicationSchema`: add `ownContribution: text.max(600).optional()` and `verification: z.enum(["unchecked", "confirmed", "partial", "not_confirmed"]).optional()`. Missing values mean empty / „nie sprawdzono”. State version stays `1`; existing saves and imports remain valid (covered by tests).
- New action `{ type: "verify"; applicationId; verification }`, employer-only via existing role guard; rejected for terminal stages.
- Draft schema gains optional `ownContribution` so drafts keep it.

## Design

Poster People is required (`docs/design-system/README.md`, `IMPLEMENTATION.md`, `HOST-COMPONENTS.md`, `VERIFICATION.md`). Reuse `RecordSheet`/`ApplicationRecord` sections, 26px H3 for the new section heading, existing Base UI `Button`, `Textarea`, radio group pattern; no new colour or card family. Verification status uses existing status/text roles, not the salary pink.

## Plan

- [x] Human approves scope and criteria in this file
- [x] Schema, action and tests (`model.test.ts`: submit, verify permissions/lock, version-1 save, scenario)
- [x] Apply form field
- [x] Employer list + detail section + verification control
- [x] Test scenario in Settings
- [x] FEATURES.md entries (CAN-09, CAN-17, EMP-07, EMP-08, new EMP-11)
- [x] Browser checks (see Handoff Notes)
- [x] `./scripts/verify` passes (exit 0: format, design-system check, lint, types, 32 unit tests, packet, build, 34 e2e)
- [ ] Separate review pass before merge

## Acceptance Criteria

- [ ] A candidate can submit with or without the own-contribution field; the employer sees exactly the submitted text.
- [ ] The employer list shows the statement (or the empty-state sentence) for every application.
- [ ] The detail view shows the statement, 2–3 category-specific questions and a cheat sheet for each question.
- [ ] The employer can set and change verification until a terminal stage; it survives reload and export/import.
- [ ] A version-1 save without the new fields imports without errors.
- [ ] Six scenario applications on one job (Apply, BrightLabs), mixed statements and scores.
- [ ] Layout matches Poster People at 1280 and 390 px, no overflow at 320 px, all controls keyboard-operable with visible focus.
- [ ] FEATURES.md updated; `./scripts/verify` passes.

## Files / Areas

- `src/features/prototype/model.ts`, `model.test.ts`, `storage.test.ts`
- `src/features/prototype/workspace.tsx` (apply form, `ApplicationsPage`)
- `src/features/prototype/application-record.tsx`, `recruiting-application.tsx`
- new `src/features/prototype/own-contribution.tsx` (section + questions), question templates as typed data
- `src/features/prototype/data/people.json`, seed in `initialState()`
- `FEATURES.md`

## Risks

- Seed changes alter the participant baseline – keep `docs/case/baseline` untouched; only interactive initial state changes.
- Template questions may not fit Lead roles well (noted risk in the solution analysis).
- Labelling: the card must not look like a verified badge ("zweryfikowany ekspert") – C1 explicitly does not want that.
- Synthetic seed makes the test about whether people notice and use the signal, not whether the signal works.

## Handoff Notes

- e2e `prototype.spec.ts`: the legacy-draft test asserted exactly one textbox in the apply form; changed to two (answer + own contribution) and asserts the new field starts empty. The intent (legacy notes/generated text stay hidden) is unchanged.
- Browser checks done in the in-app browser (dev server): scenario load → list with statements and badges; detail card for a substantive candidate; verification click saved and still pressed after reload; badge updated on the list; no horizontal overflow at 320 px on list and detail; 375 px layout readable; candidate Anna submitted with the new field and the stored text matched exactly. Test protocol for the real-person session: `docs/case/REAL_PERSON_TEST.md` plus task "6 zgłoszeń, wybierz 2 osoby do rozmowy z managerem".
- 2026-11-30: Playwright headless Chromium installed with the human's approval (`npx playwright install chromium-headless-shell`). The legacy-draft e2e test now also tabs through the new field (two extra Tab presses: before the checkbox and before Save draft/submit). Fix found by e2e: an empty statement was stored in drafts as `""`; now omitted, covered by a unit test.
- 2026-11-30: verification wording clarified after human review („Nie potwierdził” was ambiguous between an empty statement, a small contribution and a contradicted claim). Heading now „Czy w rozmowie potwierdził(a) to, co napisał(a)?”, permanent hint „Oceniasz zgodność rozmowy z opisem, nie wielkość wkładu.” Contribution size is deliberately not labelled: noticing it is what the test observes. `./scripts/verify` exit 0 after the change.
