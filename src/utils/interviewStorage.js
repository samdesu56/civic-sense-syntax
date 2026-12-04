const STORAGE_KEY = 'civicsense.interview.record.v1';
export const INTERVIEW_RECORD_EVENT = 'civicsense:interview-record-updated';

const DEFAULT_RECORD = {
  wins: 0,
  losses: 0,
  bestWittyCombo: 0,
  employeeOfTheMonthUnlocked: false,
};

function sanitizeRecord(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_RECORD };
  }
  return {
    wins: Math.max(0, Number.parseInt(raw.wins, 10) || 0),
    losses: Math.max(0, Number.parseInt(raw.losses, 10) || 0),
    bestWittyCombo: Math.max(0, Number.parseInt(raw.bestWittyCombo, 10) || 0),
    employeeOfTheMonthUnlocked: Boolean(raw.employeeOfTheMonthUnlocked),
  };
}

export function loadInterviewRecord() {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_RECORD };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RECORD };
    return sanitizeRecord(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_RECORD };
  }
}

export function saveInterviewRecord(nextRecord) {
  const normalized = sanitizeRecord(nextRecord);
  if (typeof window === 'undefined') {
    return normalized;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent(INTERVIEW_RECORD_EVENT, { detail: normalized }));
  } catch {
    // Ignore storage quota/privacy-mode errors gracefully.
  }

  return normalized;
}

export function recordMatchOutcome({ won, bestComboInMatch = 0 }) {
  const current = loadInterviewRecord();
  const nextRecord = {
    wins: current.wins + (won ? 1 : 0),
    losses: current.losses + (won ? 0 : 1),
    bestWittyCombo: Math.max(current.bestWittyCombo, bestComboInMatch),
    employeeOfTheMonthUnlocked: current.employeeOfTheMonthUnlocked || won,
  };

  return saveInterviewRecord(nextRecord);
}
