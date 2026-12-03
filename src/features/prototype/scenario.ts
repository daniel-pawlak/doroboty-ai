import { initialState, stateSchema, type Application, type Person, type State } from "./model";

/**
 * Optional test scenario for the own-contribution card: six synthetic applications to one
 * BrightLabs Apply job. Scores and summaries are prepared fixed values, not model output.
 * Higher scores deliberately go to peripheral contributions, mirroring the historical case
 * finding that the text-based score stopped separating candidates.
 */
export const SCENARIO_JOB_SLUG = "ai-operations-specialist";
export const SCENARIO_EMPLOYER_ID = "employer-brightlabs";

type Seed = {
  id: string;
  name: string;
  headline: string;
  location: string;
  score: number;
  ownContribution: string;
  answer: string;
  summary: string;
  cv: string;
  day: number;
};

const polished = (female: boolean) =>
  female
    ? "W dotychczasowych projektach rozwijałam umiejętności potrzebne do wdrożeń AI w obsłudze zgłoszeń. Uczestniczyłam w przygotowaniu i doskonaleniu rozwiązania, uwzględniając potrzeby użytkowników oraz ograniczenia danych. Potrafię współpracować z osobami technicznymi i biznesowymi, porządkować zadania i omawiać kolejne kroki."
    : "W dotychczasowych projektach rozwijałem umiejętności potrzebne do wdrożeń AI w obsłudze zgłoszeń. Uczestniczyłem w przygotowaniu i doskonaleniu rozwiązania, uwzględniając potrzeby użytkowników oraz ograniczenia danych. Potrafię współpracować z osobami technicznymi i biznesowymi, porządkować zadania i omawiać kolejne kroki.";

const seeds: Seed[] = [
  {
    id: "candidate-ewa",
    name: "Ewa Lis",
    headline: "Specjalistka ds. operacji · automatyzacja",
    location: "Warszawa",
    score: 91,
    ownContribution:
      "Prowadziłam demo dla użytkowników i przygotowałam prezentację planu wdrożenia. Konfigurację narzędzia robił zespół IT.",
    answer: `${polished(true)} Szczególnie interesuje mnie łączenie AI z codzienną pracą zespołów operacyjnych.`,
    summary:
      "Doświadczenie w obsłudze zgłoszeń i komunikacji z użytkownikami. Wysokie dopasowanie słów kluczowych do ogłoszenia.",
    cv: "Ewa Lis — specjalistka ds. operacji\n2023–2026: obsługa zgłoszeń klientów, prezentacje nowych narzędzi dla zespołu, szkolenia użytkowników.\nUmiejętności: komunikacja, prezentacje, narzędzia helpdesk.",
    day: 3,
  },
  {
    id: "candidate-piotr",
    name: "Piotr Mazur",
    headline: "Analityk procesów · AI w operacjach",
    location: "Łódź",
    score: 88,
    ownContribution: "Uczestniczyłem w warsztatach i tworzyłem przykładowe prompty dla zespołu.",
    answer: `${polished(false)} Chcę dalej rozwijać się w automatyzacji procesów z pomocą AI.`,
    summary:
      "Zna narzędzia AI i pracę warsztatową. Opis doświadczenia bardzo zbieżny z ogłoszeniem.",
    cv: "Piotr Mazur — analityk procesów\n2022–2026: mapowanie procesów, udział w warsztatach dotyczących AI, przygotowanie przykładowych promptów.\nUmiejętności: BPMN, Excel, ChatGPT.",
    day: 3,
  },
  {
    id: "candidate-natalia",
    name: "Natalia Sowa",
    headline: "Koordynatorka projektów · transformacja",
    location: "Gdańsk",
    score: 84,
    ownContribution: "Koordynowałam kalendarz warsztatów i zbierałam pomysły od zespołów.",
    answer: `${polished(true)} Dobrze odnajduję się w projektach, które łączą wiele działów.`,
    summary:
      "Doświadczenie w koordynacji projektów zmiany. Warto dopytać o udział w samym wdrożeniu.",
    cv: "Natalia Sowa — koordynatorka projektów\n2021–2026: organizacja warsztatów, harmonogramy, raportowanie postępów projektów transformacji.\nUmiejętności: organizacja, komunikacja, Jira.",
    day: 4,
  },
  {
    id: "candidate-zofia",
    name: "Zofia Wrona",
    headline: "Specjalistka ds. obsługi klienta · AI",
    location: "Poznań",
    score: 79,
    ownContribution:
      "Zmieniłam krok kategoryzacji zgłoszeń razem z właścicielem operacji i co tydzień sprawdzałam, ile odpowiedzi zespół poprawia ręcznie. Integrację z systemem zgłoszeń zrobił zespół IT.",
    answer: `${polished(true)} Najbardziej lubię sprawdzać, czy zmiana naprawdę pomaga ludziom w pracy.`,
    summary:
      "Doświadczenie w obsłudze klienta i zmianie procesu. Dopasowanie do ogłoszenia średnie.",
    cv: "Zofia Wrona — specjalistka ds. obsługi klienta\n2022–2026: zmiana kategoryzacji zgłoszeń z użyciem AI, cotygodniowy pomiar poprawek ręcznych (spadek z 41% do 18%).\nUmiejętności: analiza procesów, Zendesk, arkusze.",
    day: 4,
  },
  {
    id: "candidate-kamil",
    name: "Kamil Bąk",
    headline: "Specjalista ds. automatyzacji",
    location: "Wrocław",
    score: 76,
    ownContribution:
      "Odpowiadałem za przejście od prototypu do codziennej pracy: ustawiłem automatyczne przypisywanie zgłoszeń i poprawiałem reguły po pierwszych błędach.",
    answer: `${polished(false)} Mam doświadczenie w utrzymaniu automatyzacji po wdrożeniu.`,
    summary: "Doświadczenie w automatyzacji obsługi zgłoszeń. Dopasowanie do ogłoszenia średnie.",
    cv: "Kamil Bąk — specjalista ds. automatyzacji\n2021–2026: automatyczne przypisywanie zgłoszeń, utrzymanie reguł i poprawki po wdrożeniu, n8n.\nUmiejętności: n8n, reguły routingu, SQL.",
    day: 5,
  },
  {
    id: "candidate-jakub",
    name: "Jakub Kruk",
    headline: "Specjalista ds. operacji",
    location: "Katowice",
    score: 73,
    ownContribution: "",
    answer: `${polished(false)} Szukam roli, w której będę mógł rozwijać się w AI.`,
    summary: "Doświadczenie operacyjne. Kandydat nie opisał własnego wkładu w projekt.",
    cv: "Jakub Kruk — specjalista ds. operacji\n2020–2026: obsługa procesów back-office, udział w projekcie wdrożenia narzędzia AI.\nUmiejętności: procesy, Excel.",
    day: 5,
  },
];

export function ownContributionScenario(): State {
  const base = initialState();
  const job = base.jobs.find((item) => item.slug === SCENARIO_JOB_SLUG)!;
  const people: Person[] = seeds.map((seed) => ({
    id: seed.id,
    role: "candidate",
    name: seed.name,
    headline: seed.headline,
    bio: "Fikcyjna osoba do testu karty własnego wkładu.",
    location: seed.location,
    cv: seed.cv,
    exampleScore: seed.score,
    exampleSummary: seed.summary,
  }));
  const applications: Application[] = seeds.map((seed) => ({
    id: `application-${seed.id.replace("candidate-", "")}`,
    candidateId: seed.id,
    jobId: job.id,
    companyId: job.companyId,
    jobTitle: job.title,
    candidateName: seed.name,
    cv: seed.cv,
    answer: seed.answer,
    ...(seed.ownContribution ? { ownContribution: seed.ownContribution } : {}),
    sourceNotes: "",
    generatedAnswer: "",
    score: seed.score,
    summary: seed.summary,
    stage: "submitted",
    events: [
      {
        stage: "submitted",
        at: `2026-11-0${seed.day}T09:00:00.000Z`,
        note: "",
      },
    ],
  }));
  return stateSchema.parse({
    ...base,
    activePersonId: SCENARIO_EMPLOYER_ID,
    people: [...base.people, ...people],
    applications,
  });
}
