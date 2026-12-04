export const OFFICER_PIP_COMMENTS = {
  click: [
    "On duty! Let's get this city fixed.",
    'One small click for you, one giant leap for civic responsibility.',
    'Action logged in my mental clipboard. Keep moving!',
  ],
  scroll: [
    "Still looking? I've got the whole neighbourhood under observation.",
    'Keep going. There might be another case down there.',
    'Patrolling the page from top to bottom. Nothing gets past these ears.',
  ],
  typing: [
    'Good details make good investigations.',
    "Please don't write 'road bad'. Give me something useful.",
    'Exact landmarks help maintenance crews find the spot fast.',
  ],
  hover: [
    'You look like someone with a problem to report.',
    'Officer Pip is watching. Professionally, of course.',
    'Inspecting the evidence? Sharp eyes, citizen.',
  ],
  copy: [
    'Evidence collected. Excellent work.',
    "That's going straight into my case notes.",
    "Case file updated. Don't lose that reference!",
  ],
};

export const RUNAWAY_SURRENDER_COMMENT = "Fine. You win. Let's fix this city.";

/**
 * Picks a comment for the given event without repeating the previous line consecutively.
 */
export function pickNextComment(eventType, lastComment) {
  const pool = OFFICER_PIP_COMMENTS[eventType];
  if (!Array.isArray(pool) || pool.length === 0) {
    return null;
  }

  const candidates =
    pool.length > 1 ? pool.filter((comment) => comment !== lastComment) : pool;
  const source = candidates.length > 0 ? candidates : pool;
  const randomIndex = Math.floor(Math.random() * source.length);
  return source[randomIndex];
}
