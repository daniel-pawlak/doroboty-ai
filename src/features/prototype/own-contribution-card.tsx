import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Application, Verification } from "./model";
import {
  EMPTY_OWN_CONTRIBUTION,
  categoryNames,
  checkQuestions,
  verificationLabels,
  verificationOrder,
} from "./own-contribution";
import { usePrototype } from "./store";

/** Employer-only section: the candidate's own words, check questions and the recorded result. */
export function OwnContributionCard({ application }: { application: Application }) {
  const { state, run } = usePrototype();
  const [announcement, setAnnouncement] = useState("");
  const job = state.jobs.find((item) => item.id === application.jobId);
  const category = job?.category ?? "apply";
  const current: Verification = application.verification ?? "unchecked";
  const locked = ["hired", "rejected", "withdrawn"].includes(application.stage);
  const statement = application.ownContribution?.trim();

  return (
    <section className="own-contribution" aria-labelledby="own-contribution-heading">
      <h3 id="own-contribution-heading">Co kandydat zrobił sam</h3>
      <figure className="own-contribution-statement">
        {statement ? (
          <>
            <blockquote>
              <p>{statement}</p>
            </blockquote>
            <figcaption>Słowami kandydata, bez zmian.</figcaption>
          </>
        ) : (
          <p className="own-contribution-empty">{EMPTY_OWN_CONTRIBUTION}</p>
        )}
      </figure>

      <h4 className="own-contribution-subheading">Zapytaj w krótkiej rozmowie</h4>
      <p className="record-caption">
        Pytania przygotowane przez DoRoboty.ai dla kategorii {categoryNames[category]}. To gotowe
        szablony, nie ocena kandydata.
      </p>
      <ol className="own-contribution-questions">
        {checkQuestions(category).map((item) => (
          <li key={item.question}>
            <p className="own-contribution-question">{item.question}</p>
            <dl>
              <div>
                <dt>Dobra odpowiedź</dt>
                <dd>{item.good}</dd>
              </div>
              <div>
                <dt>Sygnał ostrzegawczy</dt>
                <dd>{item.warning}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      <h4 className="own-contribution-subheading" id="verification-heading">
        Czy w rozmowie potwierdził(a) to, co napisał(a)?
      </h4>
      <div
        className="own-contribution-choices"
        role="group"
        aria-labelledby="verification-heading"
        aria-describedby="verification-hint"
      >
        {verificationOrder.map((value) => (
          <Button
            key={value}
            type="button"
            variant={value === current ? "default" : "outline"}
            aria-pressed={value === current}
            disabled={locked}
            onClick={() => {
              if (value === current) return;
              if (run({ type: "verify", applicationId: application.id, verification: value }))
                setAnnouncement(`Zapisano ocenę: ${verificationLabels[value]}.`);
            }}
          >
            {verificationLabels[value]}
          </Button>
        ))}
      </div>
      <p className="record-caption" id="verification-hint">
        Oceniasz zgodność rozmowy z opisem, nie wielkość wkładu.{" "}
        {locked
          ? "Proces jest zakończony, ocena jest tylko do odczytu."
          : "Widoczne tylko dla pracodawcy, zapisuje się od razu i pojawia na liście kandydatów."}
      </p>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
