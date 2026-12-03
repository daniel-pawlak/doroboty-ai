import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { initialState, transition, type Action, type State } from "./model";
import { ownContributionScenario } from "./scenario";
import { STORAGE_KEY, parseState, readState, saveState, type StoragePort } from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(loaded.blocked);
  const [synced, setSynced] = useState(false);
  const latest = useRef(state);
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
  function run(action: Action) {
    try {
      commit(transition(latest.current, action));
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
    dismissSynced: useCallback(() => setSynced(false), []),
    original: loaded.original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => commit(initialState(), true),
    loadScenario: () => commit(ownContributionScenario(), true),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
