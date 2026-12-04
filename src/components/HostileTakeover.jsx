import { useEffect, useState } from 'react';
import { Lock, ShieldAlert, Sparkles } from 'lucide-react';
import officerPipImage from '../assets/officer-pip.png';
import rivetInterviewerImage from '../assets/rivet-interviewer.png';
import { PIP_MOOD_STATES } from '../utils/interviewMood';

const SECRET_WORD = 'FREEPIP';

const PIP_PLEADING_LINES = [
  'HELP! Rivet locked me in here!',
  "There's a secret way to reverse everything. Please find it!",
  'Psst... try typing FREEPIP somewhere on this page!',
];

const IGNORED_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isTypingInFormField(target) {
  if (!(target instanceof Element)) return false;
  if (IGNORED_TAGS.has(target.tagName)) return true;
  if (target instanceof HTMLElement && target.isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"]'));
}

function HostileTakeover({ phase, onTriggerRescue }) {
  const [pleaIndex, setPleaIndex] = useState(0);
  const [matchedLength, setMatchedLength] = useState(0);

  // Cycle Pip's pleading speech lines while she is trapped in the cage.
  useEffect(() => {
    if (phase !== 'captured') return undefined;

    const cycleTimer = window.setInterval(() => {
      setPleaIndex((prev) => (prev + 1) % PIP_PLEADING_LINES.length);
    }, 3200);

    return () => window.clearInterval(cycleTimer);
  }, [phase]);

  // Listen globally for the secret rescue sequence "FREEPIP" (case-insensitive).
  useEffect(() => {
    if (phase !== 'captured') return undefined;

    let buffer = '';

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingInFormField(event.target)) return;
      if (event.key.length !== 1) return;

      const nextChar = event.key.toUpperCase();
      const candidate = buffer + nextChar;

      if (SECRET_WORD.startsWith(candidate)) {
        buffer = candidate;
      } else if (SECRET_WORD.startsWith(nextChar)) {
        buffer = nextChar;
      } else {
        buffer = '';
      }

      setMatchedLength(buffer.length);

      if (buffer === SECRET_WORD) {
        buffer = '';
        onTriggerRescue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, onTriggerRescue]);

  if (phase !== 'captured' && phase !== 'rescuing') {
    return null;
  }

  const isRescuing = phase === 'rescuing';
  const pipMood = isRescuing ? PIP_MOOD_STATES.HAPPY : PIP_MOOD_STATES.SCARED;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="takeover-banner-heading"
      className={`fixed inset-0 z-50 flex items-center justify-center px-3 py-6 sm:px-6 ${
        isRescuing ? 'pointer-events-none' : 'bg-black/55 backdrop-blur-[2px]'
      }`}
    >
      <div
        className={`tm-takeover-card w-full max-w-4xl overflow-hidden rounded-xl border-2 border-[#FF7A00] bg-[#1F1E1E] text-[#FFF0E2] shadow-2xl ${
          isRescuing ? 'tm-takeover-panel-exit' : ''
        }`}
      >
        {/* BlockBeacon Takeover Top Banner */}
        <div className="tm-takeover-header flex flex-wrap items-center justify-between gap-3 border-b border-[#FF7A00]/40 bg-[#FF7A00] px-4 py-3 text-[#1F1E1E] sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1F1E1E] text-base font-black text-[#FF7A00]">
              B
            </span>
            <div>
              <span className="block text-xs font-black uppercase tracking-widest">
                BLOCKBEACON · HOSTILE TAKEOVER
              </span>
              <span className="block text-[11px] font-bold opacity-85">
                System Control Override Active
              </span>
            </div>
          </div>

          <span className="tm-takeover-lockdown-badge inline-flex items-center gap-1.5 rounded-full bg-[#1F1E1E] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FFF0E2]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#FF7A00]" aria-hidden="true" />
            {isRescuing ? 'OVERRIDE BREACHED!' : 'MAINTENANCE LOCKDOWN'}
          </span>
        </div>

        {/* Takeover Content */}
        <div className="space-y-6 p-4 sm:p-6">
          <div className="text-center">
            <h2
              id="takeover-banner-heading"
              className="tm-takeover-heading text-2xl font-black tracking-tight text-[#FFF0E2] sm:text-4xl"
            >
              {isRescuing ? 'SYSTEMS RESTORING...' : "DON'T WORRY. WE FIXED IT."}
            </h2>
            <p className="tm-takeover-copy mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-[#FFF0E2]/85 sm:text-sm">
              {isRescuing
                ? 'Wait—who gave the visitor the rescue key?! Reversing infrastructure damage now!'
                : "CivicSense had its chance. We've replaced your civic dashboard with something much more efficient: a very confident maintenance notice."}
            </p>
          </div>

          <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-2">
            {/* Kidnapped Officer Pip in Cage */}
            <div className="tm-takeover-subpanel flex flex-col items-center rounded-lg border border-white/15 bg-[#111318] p-4 text-center">
              {/* Pleading / Rescue Speech Bubble */}
              <div
                role="status"
                aria-live="polite"
                className="mb-3 w-full max-w-xs rounded-lg border border-[#4E7DB1]/60 bg-[#191E27] px-3.5 py-2.5 text-xs font-semibold leading-snug text-[#EEF1F5] shadow"
              >
                {isRescuing
                  ? "YOU DID IT! The city's back in business!"
                  : PIP_PLEADING_LINES[pleaIndex]}
              </div>

              {/* Cage Container */}
              <div className="relative flex h-52 w-48 items-center justify-center overflow-hidden rounded-md border border-white/15 bg-[#191E27]/60 p-2 sm:h-56 sm:w-52">
                <div className={`tm-holo-frame ${isRescuing ? 'tm-pip-break-free' : ''}`}>
                  <img
                    src={officerPipImage}
                    alt={
                      isRescuing
                        ? 'Officer Pip breaking free from the cage'
                        : 'Officer Pip trapped inside a cage'
                    }
                    width={935}
                    height={1024}
                    draggable={false}
                    className="tm-pip-portrait h-44 w-auto object-contain sm:h-48"
                  />
                </div>

                {/* SVG / CSS Prison Cage Overlay */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 ${
                    isRescuing ? 'tm-cage-open' : ''
                  }`}
                >
                  <svg
                    viewBox="0 0 200 220"
                    className="h-full w-full"
                    preserveAspectRatio="none"
                  >
                    <rect
                      x="6"
                      y="6"
                      width="188"
                      height="208"
                      rx="6"
                      fill="none"
                      stroke="#98A3B3"
                      strokeWidth="6"
                    />
                    <line x1="36" y1="8" x2="36" y2="212" stroke="#CBD3DF" strokeWidth="5" />
                    <line x1="68" y1="8" x2="68" y2="212" stroke="#98A3B3" strokeWidth="5" />
                    <line x1="100" y1="8" x2="100" y2="212" stroke="#CBD3DF" strokeWidth="5" />
                    <line x1="132" y1="8" x2="132" y2="212" stroke="#98A3B3" strokeWidth="5" />
                    <line x1="164" y1="8" x2="164" y2="212" stroke="#CBD3DF" strokeWidth="5" />
                    <line x1="8" y1="74" x2="192" y2="74" stroke="#778395" strokeWidth="4" />
                    <line x1="8" y1="150" x2="192" y2="150" stroke="#778395" strokeWidth="4" />
                  </svg>
                  <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FF7A00] bg-[#1F1E1E] text-[#FF7A00] shadow-lg">
                    <Lock className="h-4 w-4" />
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs font-bold text-[#EEF1F5]">Officer Pip</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wider ${pipMood.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${pipMood.dotClass}`} aria-hidden="true" />
                  MOOD: {pipMood.label}
                </span>
              </div>
            </div>

            {/* Rivet Takeover Panel */}
            <div className="tm-takeover-subpanel flex flex-col items-center rounded-lg border border-[#FF7A00]/35 bg-[#111318] p-4 text-center">
              <div
                className={`tm-takeover-rivet-bubble mb-3 w-full max-w-xs rounded-lg border border-[#FF7A00]/50 bg-[#FFF0E2] px-3.5 py-2.5 text-xs font-bold text-[#1F1E1E] shadow ${
                  isRescuing ? 'border-red-500 bg-red-100 text-red-900' : ''
                }`}
              >
                {isRescuing
                  ? 'WHAT?! How did you know the override code?!'
                  : 'Enjoy your shiny new maintenance notice. Have a compliant day!'}
              </div>

              <div
                className={`tm-holo-frame ${
                  isRescuing ? 'tm-rivet-surprised-exit' : 'tm-rivet-enter'
                }`}
              >
                <img
                  src={rivetInterviewerImage}
                  alt={
                    isRescuing
                      ? 'Rivet reacting with surprise as BlockBeacon loses control'
                      : 'Rivet smugly taking over CivicSense'
                  }
                  width={728}
                  height={1024}
                  draggable={false}
                  className="tm-rivet-portrait h-44 w-auto object-contain sm:h-48"
                />
              </div>

              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs font-bold text-[#FFF0E2]">Rivet</span>
                <span className="rounded-full bg-[#FF7A00]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#FF7A00]">
                  BLOCKBEACON
                </span>
              </div>

              {!isRescuing && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-[#98A3B3]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FF7A00]" aria-hidden="true" />
                  <span>
                    Listen closely to Pip&apos;s clue
                    {matchedLength > 0 ? ` · Signal lock ${matchedLength}/7` : '...'}
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HostileTakeover;
