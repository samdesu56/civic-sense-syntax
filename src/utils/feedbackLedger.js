/**
 * Drop 5/8: The Feedback Ledger — Raw Legacy Decoder Pipeline
 *
 * Decodes semicolon-delimited civic feedback records:
 *   <ROMAN_RATING>;<UNIX_EPOCH_SECONDS>;<BASE64_DICEBEAR_URL>;<COMMENT_TEXT>
 *
 * Normalization steps:
 *  1. Roman numerals (I-V) -> numeric 1-5 ratings
 *  2. Unix epoch seconds -> Asia/Kolkata (IST) formatted timestamps + newest-first sort
 *  3. Base64 avatar URLs -> atob() decode + /9nx/ -> /9.x/ DiceBear path normalization
 *  4. Reversed text detection -> automatic character reversal for backwards strings
 */

export const RAW_FEEDBACK_LEDGER_ENTRIES = [
  'III;1796235900;aHR0cHM6Ly9hcGkuZGljZWJlYXIuY29tLzlueC9hdmF0YWFycy9zdmc/c2VlZD1vd2w=;Used it at 2 AM. It judged me silently. Still useful.',
  'IV;1795870800;aHR0cHM6Ly9hcGkuZGljZWJlYXIuY29tLzlueC9hdmF0YWFycy9zdmc/c2VlZD1tb20=;My mom found this site. Now she uses it more than me.',
  'V;1796262600;aHR0cHM6Ly9hcGkuZGljZWJlYXIuY29tLzlueC9hdmF0YWFycy9zdmc/c2VlZD1mYXN0;Found what I needed faster than my excuses.',
  'II;1795967100;aHR0cHM6Ly9hcGkuZGljZWJlYXIuY29tLzlueC9hdmF0YWFycy9zdmc/c2VlZD1zcGlu;.won sdneirf tseb era I dna rennips gnidaol ehT',
  "V;1796112600;aHR0cHM6Ly9hcGkuZGljZWJlYXIuY29tLzlueC9hdmF0YWFycy9zdmc/c2VlZD1ib3Nz;Recommended it to my enemies. Now they're productive.",
];

const ROMAN_TO_RATING = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
};

const RATING_TO_ROMAN = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
};

const COMMON_ENGLISH_WORDS = new Set([
  'the',
  'and',
  'are',
  'now',
  'for',
  'you',
  'was',
  'this',
  'that',
  'with',
  'best',
  'friends',
  'loading',
  'spinner',
  'used',
  'site',
  'found',
  'what',
  'needed',
  'more',
  'than',
  'still',
  'useful',
  'recommended',
  'productive',
]);

const IST_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

export function parseRomanRating(roman) {
  const normalized = String(roman || '').trim().toUpperCase();
  return ROMAN_TO_RATING[normalized] ?? 3;
}

export function ratingToRoman(rating) {
  const clamped = Math.min(5, Math.max(1, Math.round(Number(rating) || 3)));
  return RATING_TO_ROMAN[clamped];
}

/**
 * Formats Unix epoch seconds as "03 Dec 2026, 07:20 AM IST" in Asia/Kolkata.
 */
export function formatUnixToIST(unixSeconds) {
  const epochMs = Number(unixSeconds) * 1000;
  if (!Number.isFinite(epochMs)) return 'Unknown IST';

  const parts = IST_DATE_FORMATTER.formatToParts(new Date(epochMs));
  const lookup = {};
  for (const part of parts) {
    lookup[part.type] = part.value;
  }

  const day = lookup.day || '01';
  const month = lookup.month || 'Jan';
  const year = lookup.year || '2026';
  const hour = lookup.hour || '12';
  const minute = lookup.minute || '00';
  const dayPeriod = (lookup.dayPeriod || 'AM').toUpperCase();

  return `${day} ${month} ${year}, ${hour}:${minute} ${dayPeriod} IST`;
}

/**
 * Decodes a Base64 DiceBear URL and normalizes legacy `/9nx/` paths to `/9.x/`.
 */
export function decodeAndNormalizeAvatarUrl(base64Url) {
  try {
    const rawDecoded = window.atob(String(base64Url || '').trim());
    const normalizedUrl = rawDecoded.replace(/\/9nx\//g, '/9.x/');
    return {
      rawDecoded,
      avatarUrl: normalizedUrl,
      wasNormalized: rawDecoded !== normalizedUrl,
    };
  } catch {
    // Fallback for non-browser environments or malformed Base64
    try {
      const rawDecoded = globalThis.atob(String(base64Url || '').trim());
      const normalizedUrl = rawDecoded.replace(/\/9nx\//g, '/9.x/');
      return {
        rawDecoded,
        avatarUrl: normalizedUrl,
        wasNormalized: rawDecoded !== normalizedUrl,
      };
    } catch {
      return {
        rawDecoded: '',
        avatarUrl: '',
        wasNormalized: false,
      };
    }
  }
}

export function buildDiceBearAvatarUrl(seed) {
  const safeSeed = encodeURIComponent(String(seed || 'citizen').trim() || 'citizen');
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

export function extractSeedFromAvatarUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.searchParams.get('seed') || 'citizen';
  } catch {
    const match = String(url || '').match(/[?&]seed=([^&]+)/i);
    return match ? decodeURIComponent(match[1]) : 'citizen';
  }
}

function countCommonWords(text) {
  const words = text.toLowerCase().match(/[a-z']+/g) || [];
  let hits = 0;
  for (const word of words) {
    if (COMMON_ENGLISH_WORDS.has(word)) {
      hits += 1;
    }
  }
  return hits;
}

/**
 * Detects reversed text (e.g., starting with terminal punctuation & ending with uppercase,
 * or containing more recognizable English words when reversed) and normalizes it.
 */
export function detectAndFixReversedText(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    return { text: '', wasReversed: false };
  }

  const reversed = [...trimmed].reverse().join('');
  const looksPunctuationFlipped = /^[.!?]/.test(trimmed) && /[A-Z]$/.test(trimmed);
  const originalWordScore = countCommonWords(trimmed);
  const reversedWordScore = countCommonWords(reversed);

  if (looksPunctuationFlipped || reversedWordScore > originalWordScore + 1) {
    return { text: reversed, wasReversed: true };
  }

  return { text: trimmed, wasReversed: false };
}

/**
 * Produces a tailored Officer Pippa civic reaction badge for each feedback record.
 */
export function getPippaReactionForFeedback({ seed = '', comment = '', rating = 3 }) {
  const normalizedSeed = String(seed).toLowerCase();
  const lowerComment = String(comment).toLowerCase();

  if (normalizedSeed === 'owl' || lowerComment.includes('2 am')) {
    return 'Night-shift ward patrol never sleeps, citizen!';
  }
  if (normalizedSeed === 'spin' || lowerComment.includes('spinner')) {
    return 'Hey, our AI cost-estimator spinner is very charismatic!';
  }
  if (normalizedSeed === 'mom' || lowerComment.includes('mom')) {
    return "Tell your mom she's officially Deputy Ward Captain!";
  }
  if (normalizedSeed === 'fast' || lowerComment.includes('faster')) {
    return 'Speed-running civic accountability — Pippa approves!';
  }
  if (normalizedSeed === 'boss' || lowerComment.includes('enemies')) {
    return "Turning rivals into model citizens? That's peak Ward diplomacy!";
  }

  if (lowerComment.includes('pothole') || lowerComment.includes('road')) {
    return 'Pothole dispatch alerted — tarmac squad standing by!';
  }
  if (lowerComment.includes('light') || lowerComment.includes('dark')) {
    return 'Streetlight patrol logged that straight onto the priority clipboard!';
  }
  if (lowerComment.includes('garbage') || lowerComment.includes('trash')) {
    return 'Sanitation radar pinged — keeping the ward spotless!';
  }

  if (rating >= 5) {
    return 'Five golden carrots! Officer Pippa is beaming with civic pride!';
  }
  if (rating === 4) {
    return 'Solid civic report card — ears perked and patrolling strong!';
  }
  if (rating === 3) {
    return 'Steady feedback logged — we’ll tune up the ward until it’s 5★!';
  }
  if (rating === 2) {
    return 'Oof, my ears just drooped — escalating your note to Ward HQ!';
  }
  return 'Code Red civic apology deployed! Pippa is on the case immediately!';
}

/**
 * Decodes a single raw semicolon-delimited ledger record.
 */
export function decodeFeedbackEntry(rawEntry, index = 0) {
  const parts = String(rawEntry || '').split(';');
  const [rawRoman = 'III', rawTimestamp = '0', rawBase64 = '', ...commentParts] = parts;
  const rawComment = commentParts.join(';');

  const rating = parseRomanRating(rawRoman);
  const unixTimestamp = Number(rawTimestamp) || 0;
  const { avatarUrl, wasNormalized } = decodeAndNormalizeAvatarUrl(rawBase64);
  const seed = extractSeedFromAvatarUrl(avatarUrl);
  const { text: comment, wasReversed } = detectAndFixReversedText(rawComment);

  return {
    id: `legacy-${unixTimestamp}-${seed || index}`,
    isLegacy: true,
    rawEntry,
    romanRating: String(rawRoman).trim().toUpperCase(),
    rating,
    unixTimestamp,
    formattedIST: formatUnixToIST(unixTimestamp),
    avatarUrl,
    avatarSeed: seed,
    avatarWasNormalized: wasNormalized,
    comment,
    wasReversed,
    pippaReaction: getPippaReactionForFeedback({ seed, comment, rating }),
  };
}

/**
 * Decodes all 5 raw legacy entries and sorts them newest first.
 */
export function getInitialDecodedFeedbackLedger() {
  return RAW_FEEDBACK_LEDGER_ENTRIES.map((entry, idx) => decodeFeedbackEntry(entry, idx)).sort(
    (a, b) => b.unixTimestamp - a.unixTimestamp
  );
}

/**
 * Creates a live citizen feedback entry from the simulator mini-form.
 */
export function createLiveFeedbackEntry({ rating, comment, seed }) {
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
  const cleanSeed = String(seed || '').trim() || `citizen-${Math.floor(100 + Math.random() * 900)}`;
  const cleanComment = String(comment || '').trim();
  const unixTimestamp = Math.floor(Date.now() / 1000);
  const avatarUrl = buildDiceBearAvatarUrl(cleanSeed);

  return {
    id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    isLegacy: false,
    rawEntry: null,
    romanRating: ratingToRoman(cleanRating),
    rating: cleanRating,
    unixTimestamp,
    formattedIST: formatUnixToIST(unixTimestamp),
    avatarUrl,
    avatarSeed: cleanSeed,
    avatarWasNormalized: false,
    comment: cleanComment,
    wasReversed: false,
    pippaReaction: getPippaReactionForFeedback({
      seed: cleanSeed,
      comment: cleanComment,
      rating: cleanRating,
    }),
  };
}

/**
 * Computes aggregate ledger stats: average score, count, and star distribution.
 */
export function computeFeedbackStats(entries = []) {
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (!entries.length) {
    return { average: 0, count: 0, breakdown };
  }

  let total = 0;
  for (const item of entries) {
    const star = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 0)));
    total += star;
    breakdown[star] = (breakdown[star] || 0) + 1;
  }

  return {
    average: Number((total / entries.length).toFixed(2)),
    count: entries.length,
    breakdown,
  };
}

/**
 * Maps live average rating to Officer Pippa's baseline mood threshold:
 *  - >= 4.0       -> HAPPY
 *  - 3.0 to 3.99  -> NEUTRAL
 *  - < 3.0        -> SAD
 */
export function getBaselineMoodFromAverage(average) {
  if (average >= 4.0) return 'HAPPY';
  if (average >= 3.0) return 'NEUTRAL';
  return 'SAD';
}
