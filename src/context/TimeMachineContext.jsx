import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ERA_BODY_CLASSES,
  ERA_STORAGE_KEY,
  TimeMachineContext,
  VALID_ERA_IDS,
} from './timeMachineShared';

function getStoredEra() {
  if (typeof window === 'undefined') return 'now';
  try {
    const saved = window.localStorage.getItem(ERA_STORAGE_KEY);
    return saved && VALID_ERA_IDS.has(saved) ? saved : 'now';
  } catch {
    return 'now';
  }
}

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
