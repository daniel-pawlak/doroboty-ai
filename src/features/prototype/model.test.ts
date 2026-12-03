import { describe, expect, it } from "vitest";
import { initialState, transition, stateSchema, type State } from "./model";
import { ownContributionScenario } from "./scenario";
const time = "2026-11-03T10:00:00.000Z";
function as(state: State, id: string) {
  return transition(state, { type: "select_person", id });
}
function submitted() {
  const s = as(initialState(), "candidate-anna");
  return transition(
    s,
    {
      type: "submit",
      jobId: s.jobs[0].id,
      notes: "Original notes",
      generated: "Generated copy",
      answer: "Approved application with sufficient context.",
      consent: true,
    },
    time,
    "application-anna",
  );
}
describe("coherent browser scenario", () => {
  it("requires approval and prevents duplicate applications", () => {
    const s = as(initialState(), "candidate-anna");
    const input = {
      type: "submit" as const,
      jobId: s.jobs[0].id,
      notes: "",
      generated: "",
      answer: "Approved application with sufficient context.",
      consent: false,
    };
    expect(() => transition(s, input, time)).toThrow("Zatwierdź");
    expect(() => transition(submitted(), { ...input, consent: true }, time)).toThrow("już wysłana");
    expect(s.applications).toHaveLength(1);
  });
  it("preserves approved sources while profile and notes evolve", () => {
    const s = submitted();
    const app = s.applications.at(-1)!;
    const changed = transition(s, {
      type: "profile",
      value: {
        name: "Updated Name",
        headline: "Updated Headline",
        bio: "Changed",
        location: "Wrocław",
      },
    });
    expect(changed.applications.at(-1)).toEqual(app);
    expect(app.candidateName).toBe("Anna Kowalska");
    expect(app.sourceNotes).toBe("Original notes");
    expect(app.generatedAnswer).toBe("Generated copy");
  });
  it("supports employer review through conversation and continuation without skipping stages", () => {
    let s = as(submitted(), "employer-brightlabs");
    expect(() =>
      transition(
        s,
        { type: "stage", applicationId: "application-anna", stage: "continued", note: "" },
        time,
      ),
    ).toThrow();
    for (const stage of [
      "reviewed",
      "interview_invited",
      "first_conversation_held",
      "continued",
      "hired",
    ] as const)
      s = transition(
        s,
        { type: "stage", applicationId: "application-anna", stage, note: "Employer note" },
        time,
      );
    expect(s.applications.at(-1)?.stage).toBe("hired");
    expect(s.applications.at(-1)?.events).toHaveLength(6);
  });
  it("rejects another employer’s stage writes and another candidate’s withdrawal", () => {
    expect(() =>
      transition(
        as(submitted(), "employer-northstar"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    expect(() =>
      transition(
        as(submitted(), "candidate-marek"),
        { type: "withdraw", applicationId: "application-anna" },
        time,
      ),
    ).toThrow();
  });
  it("makes withdrawal terminal and keeps drafts and saved jobs person-specific", () => {
    let s = submitted();
    s = transition(s, { type: "withdraw", applicationId: "application-anna" }, time);
    expect(() =>
      transition(
        as(s, "employer-brightlabs"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    s = transition(s, {
      type: "draft",
      jobId: s.jobs[1].id,
      notes: "Notes",
      generated: "Output",
      answer: "Edited",
    });
    s = transition(s, { type: "toggle_saved", jobId: s.jobs[1].id });
    expect(s.drafts[0].candidateId).toBe("candidate-anna");
    expect(s.saved[0].candidateId).toBe("candidate-anna");
  });
  it("validates broken references, duplicate submissions and invalid histories on import", () => {
    const s = submitted();
    s.applications.push({ ...s.applications.at(-1)!, id: "another-id" });
    expect(stateSchema.safeParse(s).success).toBe(false);
    const broken = submitted();
    broken.applications.at(-1)!.events.push({ stage: "hired", at: time, note: "" });
    broken.applications.at(-1)!.stage = "hired";
    expect(stateSchema.safeParse(broken).success).toBe(false);
    const unknown = initialState();
    unknown.jobs[0].companyId = "missing";
    expect(stateSchema.safeParse(unknown).success).toBe(false);
  });
  it("only publishes own-company jobs and keeps submitted job snapshots unchanged", () => {
    const state = as(submitted(), "employer-brightlabs");
    const updated = { ...state.jobs[0], title: "Updated public role" };
    const result = transition(state, { type: "publish", job: updated });
    expect(result.jobs[0].title).toBe("Updated public role");
    expect(result.applications.at(-1)?.jobTitle).toBe("AI Product Manager");
    expect(() =>
      transition(as(state, "employer-northstar"), { type: "publish", job: updated }),
    ).toThrow();
    expect(() =>
      transition(state, { type: "publish", job: { ...updated, salaryMin: 500, salaryMax: 1 } }),
    ).toThrow();
  });
});
describe("own-contribution card", () => {
  const base = {
    type: "submit" as const,
    notes: "",
    generated: "",
    answer: "Approved application with sufficient context.",
    consent: true,
  };
  it("stores the candidate's own words and omits an empty statement", () => {
    const s = as(initialState(), "candidate-anna");
    const withText = transition(
      s,
      { ...base, jobId: s.jobs[0].id, ownContribution: "Sama zmieniłam krok kategoryzacji." },
      time,
      "application-own",
    );
    expect(withText.applications.at(-1)?.ownContribution).toBe(
      "Sama zmieniłam krok kategoryzacji.",
    );
    const empty = transition(
      s,
      { ...base, jobId: s.jobs[1].id, ownContribution: "   " },
      time,
      "application-empty",
    );
    expect(empty.applications.at(-1)).not.toHaveProperty("ownContribution");
  });
  it("lets only the owning employer record verification until a terminal stage", () => {
    const app = "application-anna";
    let s = as(submitted(), "employer-northstar");
    expect(() =>
      transition(s, { type: "verify", applicationId: app, verification: "confirmed" }),
    ).toThrow("Nie znaleziono");
    s = as(s, "candidate-anna");
    expect(() =>
      transition(s, { type: "verify", applicationId: app, verification: "confirmed" }),
    ).toThrow("pracodawcy");
    s = as(s, "employer-brightlabs");
    s = transition(s, { type: "verify", applicationId: app, verification: "partial" });
    expect(s.applications.find((x) => x.id === app)?.verification).toBe("partial");
    s = transition(s, { type: "stage", applicationId: app, stage: "rejected", note: "" }, time);
    expect(() =>
      transition(s, { type: "verify", applicationId: app, verification: "confirmed" }),
    ).toThrow("zakończony");
  });
  it("accepts version-1 saves without the new optional fields", () => {
    const legacy = structuredClone(submitted()) as State;
    for (const a of legacy.applications) {
      delete a.ownContribution;
      delete a.verification;
    }
    expect(stateSchema.parse(legacy).applications.at(-1)?.verification).toBeUndefined();
  });
  it("builds a valid six-application test scenario for the BrightLabs employer", () => {
    const s = ownContributionScenario();
    expect(s.activePersonId).toBe("employer-brightlabs");
    expect(s.applications).toHaveLength(6);
    expect(new Set(s.applications.map((x) => x.jobId)).size).toBe(1);
    expect(s.applications.filter((x) => !x.ownContribution)).toHaveLength(1);
    expect(stateSchema.parse(s)).toEqual(s);
  });
});
describe("own-contribution drafts", () => {
  it("keeps the statement in a draft and omits it when empty", () => {
    const s = as(initialState(), "candidate-anna");
    const draft = { type: "draft" as const, jobId: s.jobs[0].id, notes: "", generated: "" };
    const filled = transition(s, { ...draft, answer: "x", ownContribution: "Mój moduł." });
    expect(filled.drafts.at(-1)?.ownContribution).toBe("Mój moduł.");
    const empty = transition(s, { ...draft, answer: "x", ownContribution: "" });
    expect(JSON.parse(JSON.stringify(empty.drafts.at(-1)))).not.toHaveProperty("ownContribution");
  });
});
