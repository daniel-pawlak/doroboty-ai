import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePostHog } from "@posthog/react";
import { prototypeLogger } from "@/lib/posthog-logger";
import {
  currentPerson,
  initialState,
  transition,
  type Action,
  type Person,
  type State,
} from "./model";
import { ownContributionScenario } from "./scenario";
import { STORAGE_KEY, parseState, readState, saveState, type StoragePort } from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore(posthogEnabled: boolean) {
  const posthog = usePostHog();
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const [synced, setSynced] = useState(false);
  const latest = useRef(state);
  const identifiedPersonId = useRef<string | null>(null);
  const activePerson = currentPerson(state);
  /** True while this tab holds changes that are not in localStorage. */
  const unsaved = useRef(false);
  function commit(next: State, replace = false) {
    latest.current = next;
    setState(next);
    setError("");
    setSynced(false);
    if (blocked && !replace) {
      unsaved.current = true;
      return;
    }
    try {
      saveState(browserStorage(), next);
      setIssue("");
      unsaved.current = false;
      if (replace) setBlocked(false);
    } catch (e) {
      unsaved.current = true;
      setIssue((e as Error).message);
    }
  }
  function captureAction(action: Action, previous: State) {
    if (!posthogEnabled) return;

    try {
      switch (action.type) {
        case "profile":
          posthog.capture("candidate_profile_saved");
          prototypeLogger.candidateProfileSaved();
          break;
        case "toggle_saved": {
          const saved = latest.current.saved.some((item) => item.jobId === action.jobId);
          posthog.capture("job_saved", { saved });
          break;
        }
        case "draft":
          posthog.capture("application_draft_saved");
          break;
        case "submit": {
          const job = latest.current.jobs.find((item) => item.id === action.jobId);
          posthog.capture("application_submitted", { job_category: job?.category });
          prototypeLogger.applicationSubmitted(job?.category);
          break;
        }
        case "withdraw":
          posthog.capture("application_withdrawn");
          break;
        case "stage":
          posthog.capture("application_stage_updated", { stage: action.stage });
          break;
        case "publish": {
          const isNew = !previous.jobs.some((item) => item.id === action.job.id);
          posthog.capture("job_published", {
            is_new: isNew,
            job_category: action.job.category,
            remote_status: action.job.remoteStatus,
          });
          prototypeLogger.jobPublished({
            isNew,
            jobCategory: action.job.category,
            remoteStatus: action.job.remoteStatus,
          });
          break;
        }
        case "company":
          posthog.capture("company_profile_saved");
          break;
      }
    } catch {
      // Analytics must not interfere with prototype actions.
    }
  }
  function run(action: Action) {
    try {
      const previous = latest.current;
      commit(transition(previous, action));
      captureAction(action, previous);
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }
  const identifyPerson = useCallback(
    (person: Person) => {
      if (!posthogEnabled || identifiedPersonId.current === person.id) return;

      try {
        if (identifiedPersonId.current) posthog.reset();
        posthog.identify(person.id, { name: person.name, role: person.role });
      } catch {
        // Analytics must not interfere with selecting a prototype account.
      }
      identifiedPersonId.current = person.id;
    },
    [posthog, posthogEnabled],
  );
  const clearIdentity = useCallback(() => {
    if (!posthogEnabled || !identifiedPersonId.current) return;

    try {
      posthog.reset();
    } catch {
      // Analytics must not interfere with logging out of the prototype.
    }
    identifiedPersonId.current = null;
  }, [posthog, posthogEnabled]);
  function importState(raw: string) {
    try {
      const next = parseState(raw);
      commit(next, true);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  useEffect(() => {
    if (activePerson) identifyPerson(activePerson);
    else clearIdentity();
  }, [activePerson, clearIdentity, identifyPerson]);
  // Another tab of this origin saved the scenario: adopt it instead of overwriting it later.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      if (unsaved.current) {
        setIssue(
          "Inna karta zapisała nowsze dane, a ta karta ma niezapisane zmiany. Wyeksportuj je w ustawieniach, zanim przeładujesz stronę.",
        );
        return;
      }
      let next: State;
      try {
        next = parseState(event.newValue);
      } catch {
        return;
      }
      latest.current = next;
      setState(next);
      setBlocked(false);
      setIssue("");
      setSynced(true);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return {
    state,
    issue,
    error,
    blocked,
    synced,
    posthogEnabled,
    dismissSynced: useCallback(() => setSynced(false), []),
    original: loaded.original,
    run,
    selectPerson: (person: Person) => {
      const selected = run({ type: "select_person", id: person.id });
      if (selected && posthogEnabled) {
        identifyPerson(person);
        try {
          posthog.capture("prototype_person_selected", { role: person.role });
        } catch {
          // Analytics must not interfere with selecting a prototype account.
        }
      }
      return selected;
    },
    logout: () => {
      clearIdentity();
      return run({ type: "select_person", id: null });
    },
    importState,
    clearError: () => setError(""),
    reset: () => commit(initialState(), true),
    loadScenario: () => commit(ownContributionScenario(), true),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({
  children,
  posthogEnabled,
}: {
  children: ReactNode;
  posthogEnabled: boolean;
}) {
  const store = useStore(posthogEnabled);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
