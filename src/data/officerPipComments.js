export const OFFICER_PIP_ERA_COMMENTS = {
  now: {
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
  },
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

export const RUNAWAY_SURRENDER_COMMENT = "Fine. You win. Let's fix this city.";

/**
 * Picks a comment for the given event and era without repeating the previous line consecutively.
 */
export function pickNextComment(eventType, lastComment, era = 'now') {
  const eraPool = OFFICER_PIP_ERA_COMMENTS[era] || OFFICER_PIP_ERA_COMMENTS.now;
  const pool = eraPool[eventType] || OFFICER_PIP_ERA_COMMENTS.now[eventType];
  if (!Array.isArray(pool) || pool.length === 0) {
    return null;
  }

  const candidates =
    pool.length > 1 ? pool.filter((comment) => comment !== lastComment) : pool;
  const source = candidates.length > 0 ? candidates : pool;
  const randomIndex = Math.floor(Math.random() * source.length);
  return source[randomIndex];
}
