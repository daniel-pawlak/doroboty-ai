import type { JobCategory } from "@/features/jobs/types";
import type { Verification } from "./model";

/**
 * Hand-written question templates for checking a candidate's own contribution.
 * They are fixed prototype content per job category, not AI-generated output.
 */
export type CheckQuestion = { question: string; good: string; warning: string };

const opening: CheckQuestion = {
  question: "Którą część tej pracy zrobił(a) Pan/Pani sam(a), a którą zespół lub inne osoby?",
  good: "Konkretny fragment opisany w pierwszej osobie („ustawiłam…”, „napisałem…”) i jasna granica: co robili inni.",
  warning:
    "Samo „my” i „zespół wdrożył”, brak własnej części albo przypisywanie sobie całego projektu.",
};

const byCategory: Record<JobCategory, CheckQuestion[]> = {
  build: [
    {
      question: "Co nie działało na początku i jak to Pan/Pani naprawił(a)?",
      good: "Konkretny błąd, co sprawdzał(a), jaką decyzję podjął/podjęła i co się zmieniło.",
      warning: "Ogólniki („były wyzwania”), brak przykładu albo „zespół to poprawił”.",
    },
    {
      question: "Skąd wiadomo, że rozwiązanie działa lepiej niż wcześniej?",
      good: "Kto i jak mierzył, stan przed i po, skąd pochodzi liczba.",
      warning: "Nie wie, skąd liczba, albo „tak wyszło w testach” bez szczegółów.",
    },
  ],
  apply: [
    {
      question: "Który krok procesu zmienił(a) Pan/Pani i dlaczego właśnie ten?",
      good: "Nazwany krok, osoba, która z niego korzysta, i powód wyboru.",
      warning: "„Usprawniliśmy procesy”, lista narzędzi bez konkretnego kroku.",
    },
    {
      question: "Jak sprawdzał(a) Pan/Pani, czy ludzie naprawdę korzystają ze zmiany?",
      good: "Konkretna miara lub obserwacja (np. ile odpowiedzi poprawiano ręcznie) i co z niej wynikło.",
      warning: "„Zespół był zadowolony”, brak sposobu sprawdzenia.",
    },
  ],
  lead: [
    {
      question:
        "Jaką decyzję podjął/podjęła Pan/Pani sam(a), a co należało do sponsora lub zarządu?",
      good: "Jasny mandat: co mógł/mogła zdecydować, z kim uzgadniał(a), gdzie kończyła się jego/jej rola.",
      warning: "Rozmyte „koordynowałem adopcję” bez żadnej własnej decyzji.",
    },
    {
      question: "Co celowo odłożył(a) Pan/Pani na później i dlaczego?",
      good: "Konkretny kompromis i jego powód (budżet, ryzyko, dane).",
      warning: "„Robiliśmy wszystko naraz” albo brak przykładu wyboru.",
    },
  ],
};

export function checkQuestions(category: JobCategory): CheckQuestion[] {
  return [opening, ...byCategory[category]];
}

export const categoryNames: Record<JobCategory, string> = {
  build: "Build",
  apply: "Apply",
  lead: "Lead",
};

export const verificationLabels: Record<Verification, string> = {
  unchecked: "Nie sprawdzono",
  confirmed: "Potwierdził(a)",
  partial: "Częściowo",
  not_confirmed: "Nie potwierdził(a)",
};

export const verificationOrder: Verification[] = [
  "unchecked",
  "confirmed",
  "partial",
  "not_confirmed",
];

export const EMPTY_OWN_CONTRIBUTION = "Kandydat nie opisał własnego wkładu.";
