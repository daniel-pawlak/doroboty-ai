import { Component, type ErrorInfo, type ReactNode } from "react";
import posthog from "posthog-js";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { downloadText } from "./settings";
import { STORAGE_KEY } from "./storage";

const ISSUE_URL = "https://github.com/daniel-pawlak/doroboty-ai/issues/new?template=bug.yml";

/**
 * Catches unexpected render errors so the user gets a recovery screen instead of a blank page.
 * React reports the caught error to the console itself. When PostHog was initialized, the error
 * (message, stack and component stack, no scenario data) is also sent to Error Tracking.
 */
export class ErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (!posthog.__loaded) return;
    try {
      posthog.captureException(error, { component_stack: info.componentStack ?? undefined });
    } catch {
      // Error reporting must not interfere with the recovery screen.
    }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function IssueLink() {
  return (
    <a className="underline" href={ISSUE_URL} target="_blank" rel="noreferrer">
      zgłoś problem
    </a>
  );
}

/** Fallback for one route: navigation and the rest of the shell stay usable. */
export function RouteError() {
  return (
    <section className="prototype-section">
      <h1>Nie udało się wyświetlić tej strony</h1>
      <p className="my-5">
        Wystąpił nieoczekiwany błąd. Dane zapisane w tej przeglądarce nie zostały zmienione. Odśwież
        stronę albo przejdź gdzie indziej. Kopię danych pobierzesz w ustawieniach. Jeśli błąd się
        powtarza, <IssueLink />.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={() => window.location.reload()}>
          Odśwież stronę
        </Button>
        <Link className={buttonVariants({ variant: "outline" })} to="/oferty">
          Wróć do ofert
        </Link>
        <Link className={buttonVariants({ variant: "outline" })} to="/app/settings">
          Ustawienia danych
        </Link>
      </div>
    </section>
  );
}

function readRawSave() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Last-resort fallback outside the router and store: offers reload and a raw copy of the save. */
export function AppError() {
  const raw = readRawSave();
  return (
    <main className="prototype-section">
      <h1>Aplikacja napotkała błąd</h1>
      <p className="my-5">
        Dane zapisane w tej przeglądarce nie zostały zmienione. Pobierz ich kopię, a następnie
        odśwież stronę. Jeśli błąd się powtarza, <IssueLink />.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={() => window.location.reload()}>
          Odśwież stronę
        </Button>
        {raw && (
          <Button
            type="button"
            variant="outline"
            onClick={() => downloadText("doroboty-scenariusz-kopia.json", raw)}
          >
            Pobierz kopię danych
          </Button>
        )}
      </div>
    </main>
  );
}
