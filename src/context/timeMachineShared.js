import { createContext, useContext } from 'react';

export const ERA_STORAGE_KEY = 'civicsense.timeMachine.era.v1';

export const TIME_MACHINE_ERAS = [
  { id: '1999', label: '1999', title: '1999: The Old Internet' },
  { id: '2010', label: '2010', title: '2010: Web 2.0' },
  { id: '2077', label: '2077', title: '2077: Cyberpunk Future' },
  { id: 'now', label: 'NOW', title: 'NOW: Original CivicSense' },
];

export const VALID_ERA_IDS = new Set(TIME_MACHINE_ERAS.map((item) => item.id));
export const ERA_BODY_CLASSES = TIME_MACHINE_ERAS.map((item) => `era-${item.id}`);

export const TimeMachineContext = createContext({
  era: 'now',
  setEra: () => {},
});

export function useTimeMachine() {
  return useContext(TimeMachineContext);
}
