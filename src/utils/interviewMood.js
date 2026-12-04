// Shared reusable mood-state interface for Officer Pip across CivicSense features.

export const PIP_MOOD_STATES = {
  CONFIDENT: {
    key: 'CONFIDENT',
    label: 'CONFIDENT',
    min: 66,
    max: 100,
    badgeClass: 'border-[#3E8E87]/50 bg-[#3E8E87]/15 text-[#8DD1CA]',
    dotClass: 'bg-[#3E8E87]',
    statusText: 'Poised, sharp, and ready to cross-examine.',
  },
  NERVOUS: {
    key: 'NERVOUS',
    label: 'NERVOUS',
    min: 31,
    max: 65,
    badgeClass: 'border-amber-500/45 bg-amber-500/15 text-amber-200',
    dotClass: 'bg-amber-400',
    statusText: 'Grip tightening on the clipboard...',
  },
  PANICKING: {
    key: 'PANICKING',
    label: 'PANICKING',
    min: 0,
    max: 30,
    badgeClass: 'border-red-500/50 bg-red-500/15 text-red-200',
    dotClass: 'bg-red-400',
    statusText: 'Ears twitching! One bad line away from walking out!',
  },
};

export function getMoodFromConfidence(confidence) {
  const safeConfidence = Math.max(0, Math.min(100, Number(confidence) || 0));

  if (safeConfidence >= PIP_MOOD_STATES.CONFIDENT.min) {
    return PIP_MOOD_STATES.CONFIDENT;
  }
  if (safeConfidence >= PIP_MOOD_STATES.NERVOUS.min) {
    return PIP_MOOD_STATES.NERVOUS;
  }
  return PIP_MOOD_STATES.PANICKING;
}
