export const PIP_MOODS = {
  HAPPY: 'HAPPY',
  BORED: 'BORED',
  MISSED_YOU: 'MISSED YOU',
  ANNOYED: 'ANNOYED',
};

export const MOOD_META = {
  [PIP_MOODS.HAPPY]: {
    label: 'HAPPY',
    shortTag: 'On Patrol',
    accentHex: '#3E8E87',
    glowRgba: 'rgba(62, 142, 135, 0.35)',
    badgeClasses: 'border-[#3E8E87]/60 bg-[#122629]/95 text-[#8BE4DB]',
    dotClasses: 'bg-[#34D399]',
    bubbleBorderClasses: 'border-[#4E7DB1]/55',
    tailBorderClasses: 'border-[#4E7DB1]/55',
  },
  [PIP_MOODS.BORED]: {
    label: 'BORED',
    shortTag: 'Idle Alert',
    accentHex: '#D99B38',
    glowRgba: 'rgba(217, 155, 56, 0.3)',
    badgeClasses: 'border-amber-400/50 bg-[#252016]/95 text-amber-200',
    dotClasses: 'bg-amber-400',
    bubbleBorderClasses: 'border-amber-400/50',
    tailBorderClasses: 'border-amber-400/50',
  },
  [PIP_MOODS.MISSED_YOU]: {
    label: 'MISSED YOU',
    shortTag: 'Welcome Back',
    accentHex: '#E06BA8',
    glowRgba: 'rgba(224, 107, 168, 0.38)',
    badgeClasses: 'border-pink-400/55 bg-[#291727]/95 text-pink-200',
    dotClasses: 'bg-pink-400',
    bubbleBorderClasses: 'border-pink-400/55',
    tailBorderClasses: 'border-pink-400/55',
  },
  [PIP_MOODS.ANNOYED]: {
    label: 'ANNOYED',
    shortTag: 'Civic Warning',
    accentHex: '#EA5858',
    glowRgba: 'rgba(234, 88, 88, 0.42)',
    badgeClasses: 'border-rose-500/60 bg-[#2A161A]/95 text-rose-200',
    dotClasses: 'bg-rose-500',
    bubbleBorderClasses: 'border-rose-500/55',
    tailBorderClasses: 'border-rose-500/55',
  },
};

export const RUNAWAY_SURRENDER_COMMENT =
  "Fine. You win. Stop chasing my buttons and let's actually fix this ward!";

export const MOOD_COMMENTS = {
  [PIP_MOODS.HAPPY]: {
    greeting: 'Pothole patrol reporting for duty! Let’s fix this ward.',
    enter: [
      'Pothole patrol reporting for duty! Let’s fix this ward.',
      'Back in top civic spirits! Point me to the nearest broken streetlight.',
      'Clipboard ready, ears perked — let’s make this neighbourhood shine!',
    ],
    recoveryFromBored: [
      'Aha, you’re alive! Back on active civic patrol!',
      'There you are! Thought a pothole had claimed another citizen.',
      'Now we’re moving! Let’s log a report and get crews rolling.',
    ],
    recoveryFromAnnoyed: [
      'Much better! See how smooth civic duty is when we cooperate?',
      'Deep bunny breaths... okay, crisis averted. Great job filling that in!',
      'Form fields looking sharp! Forgiven — let’s get this submitted.',
    ],
    reportSubmitted: [
      'Report logged and stamped! You just made this ward a little safer.',
      'Gold-star citizenship right there! Dispatching that to the civic queue.',
      'Case filed in record time! Officer Pip salutes you, citizen.',
    ],
    actions: {
      click: [
        'On duty! Let’s get this city fixed.',
        'One small click for you, one giant leap for civic responsibility.',
        'Action logged on my clipboard. Keep that momentum going!',
      ],
      scroll: [
        'Patrolling the ward from top to bottom. Nothing gets past these ears.',
        'Keep scrolling — let’s see what else this neighbourhood needs.',
        'Scouting every corner of the portal. Sharp civic instincts!',
      ],
      typing: [
        'Good details make fast repairs. Keep those specifics coming!',
        'Exact landmarks help maintenance crews find the spot in half the time.',
        'Now that’s textbook civic reporting. Officer Pip approves!',
      ],
      hover: [
        'You look like a citizen ready to fix something today.',
        'Officer Pip is on standby. Ready when you are!',
        'Inspecting the civic evidence? Sharp eyes, citizen.',
      ],
      copy: [
        'Evidence collected. Excellent civic work!',
        'Copied straight to the case file — don’t lose that reference!',
        'Reference secured. Maintenance dispatch will love this.',
      ],
    },
  },

  [PIP_MOODS.BORED]: {
    enter: [
      'Hello? Did the potholes swallow you too, or are we filing a report today?',
      'Fifteen seconds of total silence... even the broken streetlights blink faster.',
      'Tap, tap, tap... my bunny foot isn’t going to tap itself forever, citizen.',
    ],
    idle: [
      'Still out there? I’m waving in 3D here — give a bunny a click!',
      'Should I file a missing-person report for your mouse cursor?',
      'The potholes aren’t going to patch themselves while we stare at the screen.',
      'Yoohoo! Over here! Officer Pip is losing ear perkiness by the second.',
    ],
    actions: {
      click: [
        'Oh, a click! Welcome back from the land of the statues.',
        'Finally some movement on my radar!',
      ],
      scroll: [
        'Scrolling at last! My clipboard was gathering actual dust.',
        'Look at that — signs of civic life!',
      ],
      typing: [
        'Typing! Music to my very bored bunny ears.',
        'Words on the page! You just saved me from a nap.',
      ],
      hover: [
        'Hovering is a start... go on, click something!',
        'Just passing by, or are we actually solving a civic case?',
      ],
      copy: [
        'Copying text? Hey, at least something is happening now.',
        'Case notes revived from hibernation.',
      ],
    },
  },

  [PIP_MOODS.MISSED_YOU]: {
    enter: [
      'You left me alone with the uncollected garbage?! Never leave this tab again!',
      'YOU’RE BACK! Do you know how long five seconds feels in bunny time?!',
      'Other tabs don’t care about your street’s potholes like I do! Welcome back!',
      'I thought you abandoned CivicSense forever! Hold on, spinning with relief!',
    ],
    actions: {
      click: [
        'Yes, keep clicking right here where I can see you!',
        'So glad you’re back on duty in this tab!',
      ],
      scroll: [
        'Stay right here with me — plenty of civic action on this page!',
        'Scrolling right back into my good graces!',
      ],
      typing: [
        'Typing in MY tab again? All is forgiven!',
        'Nothing says "I’m back" like a crisp issue description.',
      ],
      hover: [
        'Promise you’re not hovering toward the close-tab button, right?',
        'Just checking you’re really here and not a mirage!',
      ],
      copy: [
        'Take all the case notes you want — just don’t switch tabs again!',
        'Copying evidence right back where you belong!',
      ],
    },
  },

  [PIP_MOODS.ANNOYED]: {
    enter: [
      'Hey! Quit chasing the runaway button like it’s a carrot!',
      'Stop chasing the submit button and actually fill in the civic details first!',
      'My ears are flattening just watching you play tag with that button.',
    ],
    runawayHero: {
      1: [
        'Whoa there! That button’s faster than a speeding scooter.',
        'Nice try! Catching CivicSense reports takes sharper reflexes than that.',
      ],
      2: [
        'Seriously? Chasing it a second time? My patience is wearing thin!',
        'Quit poking the runaway button — you’re making my badge vibrate!',
      ],
      3: [
        'THREE times?! Are we filing a civic report or running bunny cardio?!',
        'That’s it — ears pinned back! One more chase and I’m writing YOU a citation!',
      ],
    },
    runawayModal: {
      1: [
        'Stop chasing the submit button and actually type the location first!',
        'Nice try! Fill in the location and description before clicking submit.',
      ],
      2: [
        'It’s going to keep dodging until you type the location and description!',
        'Two dodges and still blank fields?! My clipboard is shaking!',
      ],
      3: [
        'STOP CHASING THE SUBMIT BUTTON! Type the location and description already!',
        'Maximum bunny exasperation reached! Fill the required fields and it’ll hold still!',
      ],
    },
    actions: {
      click: [
        'Less frantic clicking, more civic problem-solving, please.',
        'I’m watching that cursor very closely right now.',
      ],
      scroll: [
        'Scrolling away from the evidence? I’ve got my eye on you.',
        'Hmph. Still recovering from that button chase.',
      ],
      typing: [
        'YES! Typing! Keep filling those fields and I’ll calm right down.',
        'Finally — real civic details instead of button gymnastics.',
      ],
      hover: [
        'Don’t even think about chasing that button again...',
        'Careful where you point that cursor, citizen.',
      ],
      copy: [
        'Sure, copy whatever you need — just fill in the form properly!',
        'Logged. Grumpily, but logged.',
      ],
    },
  },
};

export const OFFICER_PIP_ERA_COMMENTS = {
  now: MOOD_COMMENTS[PIP_MOODS.HAPPY].actions,
  1999: {
    click: [
      'Hold on, this is loading on dial-up...',
      "You've got mail! Well, technically, you've got a pothole report.",
      'Clicked! Nobody pick up the landline or we lose the connection.',
    ],
    scroll: [
      'BRB, my browser is buffering.',
      'Scrolling down the information superhighway at 56k!',
      'Still loading these totally awesome 1999 tables...',
    ],
    typing: [
      'Good details make good web-guestbook entries!',
      'Typing at 20 words a minute? Ask Jeeves would be proud.',
      'Make sure your street name fits before Netscape freezes!',
    ],
    hover: [
      'Best viewed in 800x600! Also, nice mouseover.',
      'Careful hovering there—my pixel ears are delicate.',
      'Visitor #000042 spotted inspecting the page!',
    ],
    copy: [
      'Saving evidence straight to a 3.5-inch floppy disk!',
      'Copied! Remember to paste that into Notepad before rebooting.',
      'Ctrl+C complete. File size: 14 kilobytes of pure civic duty.',
    ],
  },
  2010: {
    click: [
      'Look at those glossy buttons. Peak web design!',
      'Clicked with maximum Web 2.0 bevel satisfaction.',
      'One shiny click closer to fixing the neighbourhood!',
    ],
    scroll: [
      'Everything looks better with a gradient.',
      'Web 2.0 called. It wants its shadows back.',
      'Gliding smoothly past those rounded glass panels!',
    ],
    typing: [
      'Smart details! Way better than a status update.',
      'Keep typing—no 140-character limit on civic reports here!',
      'Documenting the issue like a true Web 2.0 power user.',
    ],
    hover: [
      'Ooh, feel that glossy hover glow.',
      'Officer Pip is monitoring these ultra-shiny widgets.',
      'Spotted an issue? Hit that big orange aqua button!',
    ],
    copy: [
      'Evidence bookmarked and copied with rounded-corner precision!',
      'Straight into my shiny cloud clipboard!',
      'Copied! Share-worthy civic evidence.',
    ],
  },
  2077: {
    click: [
      'Citizen, your complaint has entered the neural network.',
      'Command acknowledged. Routing signal across Sector 7.',
      'Holo-click verified. Dispatching cyber-maintenance drone.',
    ],
    scroll: [
      'Scanning the city grid. Three infrastructure anomalies detected.',
      'Sweeping neon sector logs—keep scrolling, runner.',
      'Telemetry stream active across all municipal sub-levels.',
    ],
    typing: [
      'Uploading pothole coordinates to the urban mainframe.',
      'Neural input detected. Be precise—AI dispatchers hate vague data.',
      'Encrypting street coordinates into the CivicSense ledger.',
    ],
    hover: [
      'Retinal scan locked onto target element.',
      'Holographic optics active. Report any grid anomalies.',
      'Cyber-Pip has the entire neon corridor under surveillance.',
    ],
    copy: [
      'Data shard extracted to your local cyber-deck.',
      'Evidence packet cloned from the urban mainframe.',
      'Encrypted coordinates copied. Stay sharp, citizen.',
    ],
  },
};

export const OFFICER_PIP_COMMENTS = OFFICER_PIP_ERA_COMMENTS.now;

function pickRandomDistinct(pool, lastComment) {
  if (!Array.isArray(pool) || pool.length === 0) {
    return null;
  }
  const candidates = pool.length > 1 ? pool.filter((line) => line !== lastComment) : pool;
  const source = candidates.length > 0 ? candidates : pool;
  return source[Math.floor(Math.random() * source.length)];
}

/**
 * Picks a mood-synchronized comment without repeating the immediately previous line.
 */
export function pickMoodComment({
  mood = PIP_MOODS.HAPPY,
  category = 'actions',
  eventType = null,
  lastComment = '',
  escalationLevel = 1,
  source = 'hero',
}) {
  const moodBank = MOOD_COMMENTS[mood] || MOOD_COMMENTS[PIP_MOODS.HAPPY];

  if (category === 'runaway') {
    const runawayPoolMap =
      source === 'modal'
        ? MOOD_COMMENTS[PIP_MOODS.ANNOYED].runawayModal
        : MOOD_COMMENTS[PIP_MOODS.ANNOYED].runawayHero;
    const clampedLevel = Math.min(3, Math.max(1, escalationLevel));
    const pool = runawayPoolMap[clampedLevel] || MOOD_COMMENTS[PIP_MOODS.ANNOYED].enter;
    return pickRandomDistinct(pool, lastComment);
  }

  if (category === 'actions' && eventType) {
    const actionPool = moodBank.actions?.[eventType];
    if (actionPool) {
      return pickRandomDistinct(actionPool, lastComment);
    }
  }

  const categoryPool = moodBank[category];
  if (Array.isArray(categoryPool)) {
    return pickRandomDistinct(categoryPool, lastComment);
  }

  return pickRandomDistinct(moodBank.enter, lastComment);
}

/**
 * Picks a comment for the given event and era without repeating the previous line consecutively.
 */
export function pickNextComment(eventType, lastComment, era = 'now') {
  const eraPool = OFFICER_PIP_ERA_COMMENTS[era] || OFFICER_PIP_ERA_COMMENTS.now;
  const pool = eraPool[eventType] || OFFICER_PIP_ERA_COMMENTS.now[eventType];
  return pickRandomDistinct(pool, lastComment);
}
