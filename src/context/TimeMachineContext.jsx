import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const ERA_STORAGE_KEY = 'civicsense.timeMachine.era.v1';

export const TIME_MACHINE_ERAS = [
  { id: '1999', label: '1999', title: '1999: The Old Internet' },
  { id: '2010', label: '2010', title: '2010: Web 2.0' },
  { id: '2077', label: '2077', title: '2077: Cyberpunk Future' },
  { id: 'now', label: 'NOW', title: 'NOW: Original CivicSense' },
];

const VALID_ERA_IDS = new Set(TIME_MACHINE_ERAS.map((item) => item.id));
const ERA_BODY_CLASSES = TIME_MACHINE_ERAS.map((item) => `era-${item.id}`);

function getStoredEra() {
  if (typeof window === 'undefined') return 'now';
  try {
    const saved = window.localStorage.getItem(ERA_STORAGE_KEY);
    return saved && VALID_ERA_IDS.has(saved) ? saved : 'now';
  } catch {
    return 'now';
  }
}

const TimeMachineContext = createContext({
  era: 'now',
  setEra: () => {},
});

export function TimeMachineProvider({ children }) {
  const [era, setEraState] = useState(() => getStoredEra());

  const setEra = useCallback((nextEra) => {
    if (!VALID_ERA_IDS.has(nextEra)) return;
    setEraState(nextEra);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ERA_STORAGE_KEY, nextEra);
      } catch {
        // Ignore storage errors gracefully.
      }
    }
  }, []);

  // Sync era class onto document.body and keep cross-tab storage in sync.
  useEffect(() => {
    const body = document.body;
    body.classList.remove(...ERA_BODY_CLASSES);
    body.classList.add(`era-${era}`);

    return () => {
      body.classList.remove(...ERA_BODY_CLASSES);
    };
  }, [era]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key !== ERA_STORAGE_KEY) return;
      const next = event.newValue && VALID_ERA_IDS.has(event.newValue) ? event.newValue : 'now';
      setEraState(next);
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const value = useMemo(() => ({ era, setEra }), [era, setEra]);

  return <TimeMachineContext.Provider value={value}>{children}</TimeMachineContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTimeMachine() {
  return useContext(TimeMachineContext);
}
