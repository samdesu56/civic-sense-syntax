export const BLOCKBEACON_THEME = {
  primary: '#FF7A00',
  secondary: '#1F1E1E',
  accent: '#FFF0E2',
};

export const DIFFICULTY_MODES = {
  easy: {
    id: 'easy',
    label: 'Easy',
    seconds: 12,
    description: '12 seconds per answer',
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    seconds: 10,
    description: '10 seconds per answer',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    seconds: 7,
    description: '7 seconds per answer',
  },
};

export const DEFAULT_DIFFICULTY = 'normal';

export const DAMAGE_RULES = {
  witty: {
    patienceDelta: -25,
    confidenceDelta: 0,
    label: 'Witty',
  },
  wittyCombo: {
    patienceDelta: -50,
    confidenceDelta: 0,
    label: 'Witty Combo x3!',
  },
  safe: {
    patienceDelta: -10,
    confidenceDelta: 0,
    label: 'Safe',
  },
  cringe: {
    patienceDelta: 0,
    confidenceDelta: -20,
    label: 'Cringe',
  },
  counter: {
    patienceDelta: -30,
    confidenceDelta: 0,
    label: 'Counter-Question!',
  },
  timeout: {
    patienceDelta: 0,
    confidenceDelta: -15,
    label: 'Timed Out',
  },
};

export const INTERVIEW_QUESTIONS = [
  {
    id: 'whatsapp-vs-civicsense',
    question: 'Why should we hire CivicSense over a neighbourhood WhatsApp group?',
    answers: [
      {
        id: 'q1-witty',
        type: 'witty',
        text: 'WhatsApp spreads messages. We turn civic complaints into trackable action.',
        rivetLine: 'Hmph. Cute tagline—and annoyingly accurate.',
        pipReaction: 'Sharp strike! Rivet is taking notes.',
      },
      {
        id: 'q1-safe',
        type: 'safe',
        text: 'CivicSense gives citizens a structured platform to report and track civic issues.',
        rivetLine: 'Standard textbook pitch. At least it makes sense.',
        pipReaction: 'Steady answer—kept things on track.',
      },
      {
        id: 'q1-cringe',
        type: 'cringe',
        text: 'Because our notification sound is cooler.',
        rivetLine: 'Right. Let me pencil in "delusional" on my tablet.',
        pipReaction: 'Ouch! That landed awkwardly.',
      },
    ],
    counterQuestion: {
      text: "Wait—can BlockBeacon turn a citizen's photo and location into an admin-tracked case in three clicks?",
      rivetLine: 'Whoa—don’t flip the interview on me, bunny!',
      pipReaction: 'Counter-Question landed! Rivet is rattled!',
    },
    timeoutLine: 'Silence? Even a neighbourhood group replies faster than that.',
    timeoutPipReaction: 'Frozen under the spotlight!',
  },
  {
    id: 'report-details',
    question: 'What information can citizens include in a report?',
    answers: [
      {
        id: 'q2-witty',
        type: 'witty',
        text: 'Category, location, details and optional photo. Even a pothole deserves a proper case file.',
        rivetLine: 'A "pothole case file"? Fine, that actually sounds organized.',
        pipReaction: 'Bullseye! Rivet’s smug grin just slipped.',
      },
      {
        id: 'q2-safe',
        type: 'safe',
        text: 'Citizens can submit an issue category, location, description and optional photograph.',
        rivetLine: 'Clear enough. You actually read your own form.',
        pipReaction: 'Solid, factual delivery.',
      },
      {
        id: 'q2-cringe',
        type: 'cringe',
        text: "A blurry photo and the words 'somewhere near me'.",
        rivetLine: 'And you wonder why maintenance crews sigh when you walk in.',
        pipReaction: 'Yikes—wrong side of the clipboard!',
      },
    ],
    counterQuestion: {
      text: 'Tell me, Rivet—how many unstructured forms does BlockBeacon reject before enforcing categories and 5 MB image checks?',
      rivetLine: 'Tch! Keep your clipboard out of our intake metrics!',
      pipReaction: 'Direct hit with the Counter-Question!',
    },
    timeoutLine: 'Forgot your own form fields already? Clock is ticking.',
    timeoutPipReaction: 'Missed the timer!',
  },
  {
    id: 'status-tracking',
    question: 'How do citizens know their complaints are being handled?',
    answers: [
      {
        id: 'q3-witty',
        type: 'witty',
        text: "Their complaints don't disappear into a municipal black hole. They can track every status update.",
        rivetLine: 'Okay, "municipal black hole" got a reluctant nod from me.',
        pipReaction: 'Clean hit! Rivet felt that one.',
      },
      {
        id: 'q3-safe',
        type: 'safe',
        text: 'Reports move through Pending, In Progress and Resolved.',
        rivetLine: 'Three clear stages. Predictable, yet effective.',
        pipReaction: 'Safe and clear workflow explanation.',
      },
      {
        id: 'q3-cringe',
        type: 'cringe',
        text: 'We tell them to have faith.',
        rivetLine: 'Thoughts and prayers for potholes? Next joke, please.',
        pipReaction: 'Oof. Rivet was NOT impressed.',
      },
    ],
    counterQuestion: {
      text: 'Do BlockBeacon users get real-time Pending, In Progress, and Resolved transparency—or just a corporate "we value your feedback"?',
      rivetLine: 'Hey! Our automated corporate phrasing is proprietary!',
      pipReaction: 'Counter-Question strikes true!',
    },
    timeoutLine: 'No update at all? Looks like your answer is stuck in Pending.',
    timeoutPipReaction: 'Timed out on status tracking!',
  },
  {
    id: 'photo-evidence',
    question: 'Why is photo evidence useful?',
    answers: [
      {
        id: 'q4-witty',
        type: 'witty',
        text: "A picture gives an investigation something better than someone's description of a really ugly pothole.",
        rivetLine: 'Fair point. "Really ugly" is not an engineering metric.',
        pipReaction: 'Nailed it! Rivet’s patience is wearing thin.',
      },
      {
        id: 'q4-safe',
        type: 'safe',
        text: 'Photographs provide additional context about the reported issue.',
        rivetLine: 'True. Visual context saves a lot of guesswork.',
        pipReaction: 'Measured and accurate.',
      },
      {
        id: 'q4-cringe',
        type: 'cringe',
        text: 'We just like looking at pictures.',
        rivetLine: 'This is civic infrastructure, not a weekend photo album.',
        pipReaction: 'Cringe alert! Confidence took a hit.',
      },
    ],
    counterQuestion: {
      text: 'Does BlockBeacon protect uploaded citizen evidence in a private storage bucket with short-lived signed links like CivicSense does?',
      rivetLine: 'Wait—you actually store evidence privately with signed URLs?!',
      pipReaction: 'Security Counter-Question stunned Rivet!',
    },
    timeoutLine: "Blank stare isn't exactly visual evidence, Officer Pip.",
    timeoutPipReaction: 'Too slow! Confidence dropped.',
  },
  {
    id: 'admin-management',
    question: 'How do administrators manage incoming complaints?',
    answers: [
      {
        id: 'q5-witty',
        type: 'witty',
        text: 'One organized dashboard instead of a hundred complaints scattered across conversations.',
        rivetLine: 'Annoyingly clean. Even I hate chasing scattered threads.',
        pipReaction: 'Great comeback! Rivet is sweating.',
      },
      {
        id: 'q5-safe',
        type: 'safe',
        text: 'Administrators can review reports, filter them and update their status.',
        rivetLine: 'Solid operational basics. Nothing flashy, nothing broken.',
        pipReaction: 'Composed and professional.',
      },
      {
        id: 'q5-cringe',
        type: 'cringe',
        text: 'We give everyone a clipboard and hope for the best.',
        rivetLine: 'Hope is not a municipal workflow, rabbit.',
        pipReaction: 'Oops—even my clipboard cringed.',
      },
    ],
    counterQuestion: {
      text: 'Can your admins filter by Pending, In Progress, Resolved, and category while inspecting full report details in one console?',
      rivetLine: 'Stop auditing my product roadmap during your own interview!',
      pipReaction: 'Counter-Question put Rivet on the defensive!',
    },
    timeoutLine: 'If admins waited this long, the streetlamp would rust first.',
    timeoutPipReaction: 'Clock ran out!',
  },
  {
    id: 'beyond-basic-form',
    question: 'What makes CivicSense different from a basic complaint form?',
    answers: [
      {
        id: 'q6-witty',
        type: 'witty',
        text: 'We connect reporting, evidence, tracking and administration in one workflow.',
        rivetLine: 'Alright, that actually sounds like a full system. Don’t gloat.',
        pipReaction: 'Crisp end-to-end pitch!',
      },
      {
        id: 'q6-safe',
        type: 'safe',
        text: 'CivicSense provides a structured reporting and status-tracking experience.',
        rivetLine: 'Coherent enough. You stayed on message.',
        pipReaction: 'Clean, dependable answer.',
      },
      {
        id: 'q6-cringe',
        type: 'cringe',
        text: 'Our button colours are nicer.',
        rivetLine: 'Wait—are you seriously pitching CSS hex codes to BlockBeacon?',
        pipReaction: 'Big yikes! Wrong room for that line.',
      },
    ],
    counterQuestion: {
      text: 'Ask yourself, Rivet: why does BlockBeacon need to interview me if a basic form could already do what CivicSense does?',
      rivetLine: 'Gah! Watch your tone—and stop making good points!',
      pipReaction: 'Power Counter-Question!',
    },
    timeoutLine: 'A basic form would at least have a placeholder response by now.',
    timeoutPipReaction: 'Time expired!',
  },
  {
    id: 'public-stats-privacy',
    question: 'How do you share reporting statistics publicly without leaking individual citizen submissions?',
    answers: [
      {
        id: 'q7-witty',
        type: 'witty',
        text: 'Everyone sees the city-wide scoreboard; nobody peeks at another resident’s private case file.',
        rivetLine: 'Privacy plus public accountability? Ugh, I actually respect that.',
        pipReaction: 'Direct hit on privacy & transparency!',
      },
      {
        id: 'q7-safe',
        type: 'safe',
        text: 'Public summary counts show aggregate totals while keeping individual reports scoped to their submitter.',
        rivetLine: 'Sensible access control. Checks out.',
        pipReaction: 'Accurate architectural summary.',
      },
      {
        id: 'q7-cringe',
        type: 'cringe',
        text: 'We just hope nobody scrolls down to look.',
        rivetLine: 'That is literally the opposite of security.',
        pipReaction: 'Ouch—Rivet hated that answer.',
      },
    ],
    counterQuestion: {
      text: 'Does BlockBeacon separate public aggregate totals from row-level citizen privacy and admin-only queries?',
      rivetLine: 'Our legal team told me not to answer architecture questions on camera!',
      pipReaction: 'Counter-Question rattled Rivet!',
    },
    timeoutLine: 'Quiet as an empty database. Moving on.',
    timeoutPipReaction: 'Timer hit zero!',
  },
  {
    id: 'google-accountability',
    question: 'Why require Google Sign-In before citizens submit or view their own reports?',
    answers: [
      {
        id: 'q8-witty',
        type: 'witty',
        text: 'It stops drive-by spam and ties every report to a real resident who can track it.',
        rivetLine: 'Anti-spam and ownership in one move. Not bad, officer.',
        pipReaction: 'Confident answer—Rivet felt the heat!',
      },
      {
        id: 'q8-safe',
        type: 'safe',
        text: 'Signing in prevents spam and links reports to the citizen’s account for status tracking.',
        rivetLine: 'Practical reasoning. Carry on.',
        pipReaction: 'Clear and straightforward.',
      },
      {
        id: 'q8-cringe',
        type: 'cringe',
        text: 'Because I wanted to know everyone’s email address.',
        rivetLine: 'Excuse me? That is an HR violation waiting to happen.',
        pipReaction: 'Wrong answer! Confidence dropped!',
      },
    ],
    counterQuestion: {
      text: 'Do you verify both citizen accounts and administrator privileges server-side before allowing status updates?',
      rivetLine: 'Stop poking at our auth layer—I ask the questions here!',
      pipReaction: 'Counter-Question caught Rivet off guard!',
    },
    timeoutLine: 'Lost your login token mid-sentence? Time’s up.',
    timeoutPipReaction: 'Timed out!',
  },
  {
    id: 'supported-categories',
    question: 'What kinds of infrastructure problems can citizens report on CivicSense?',
    answers: [
      {
        id: 'q9-witty',
        type: 'witty',
        text: "Potholes, broken streetlights, overflowing garbage, water leaks—plus an 'Other' catch-all for whatever chaos hits next.",
        rivetLine: 'Okay, covering the big four plus an Other bucket makes sense.',
        pipReaction: 'Covered every category with style!',
      },
      {
        id: 'q9-safe',
        type: 'safe',
        text: 'Citizens can report potholes, streetlights, garbage, water leakage, and other public-infrastructure issues.',
        rivetLine: 'Straight off your category list. Neat and tidy.',
        pipReaction: 'Clear and accurate.',
      },
      {
        id: 'q9-cringe',
        type: 'cringe',
        text: 'Mostly complaints about Monday mornings.',
        rivetLine: 'If only I could file a ticket against this answer.',
        pipReaction: 'Ugh—dropped the ball on that one!',
      },
    ],
    counterQuestion: {
      text: 'Can BlockBeacon break down incoming reports across five dedicated infrastructure categories right on the admin overview?',
      rivetLine: 'Our analytics tab is... under scheduled maintenance! Next question!',
      pipReaction: 'Counter-Question caught Rivet bluffing!',
    },
    timeoutLine: 'Couldn’t even name four civic issues in time?',
    timeoutPipReaction: 'Out of time!',
  },
  {
    id: 'photo-validation',
    question: 'What happens if someone tries to upload a huge video or unsupported file as report evidence?',
    answers: [
      {
        id: 'q10-witty',
        type: 'witty',
        text: 'Our intake checks stop it cold—JPG, JPEG, PNG, or WEBP up to 5 MB only, zero bloat.',
        rivetLine: 'Strict file validation right in the browser? Respectable.',
        pipReaction: 'Precision hit on validation!',
      },
      {
        id: 'q10-safe',
        type: 'safe',
        text: 'The form accepts JPG, JPEG, PNG, and WEBP images up to 5 MB and rejects invalid files.',
        rivetLine: 'Good hygiene. Keeps storage predictable.',
        pipReaction: 'Clean technical answer.',
      },
      {
        id: 'q10-cringe',
        type: 'cringe',
        text: 'We ask them to mail us a USB drive.',
        rivetLine: 'Are you applying for 2026 or 2006?',
        pipReaction: 'Major cringe—confidence dropped!',
      },
    ],
    counterQuestion: {
      text: 'Does BlockBeacon let residents preview, replace, and remove report photos cleanly before submitting—even with zero photo required?',
      rivetLine: 'Why are you pitching UX polish to the interviewer?!',
      pipReaction: 'Counter-Question landed cleanly!',
    },
    timeoutLine: 'Timed out faster than an oversized upload.',
    timeoutPipReaction: 'Timer expired!',
  },
];

export function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildShuffledDeck() {
  return shuffleArray(INTERVIEW_QUESTIONS).map((item) => ({
    ...item,
    answers: shuffleArray(item.answers),
  }));
}
