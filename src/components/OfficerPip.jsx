import { useCallback, useEffect, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import officerPipImage from '../assets/officer-pip.png';
import { useTimeMachine } from '../context/timeMachineShared';
import { pickNextComment } from '../data/officerPipComments';
import OfficerPip3DAvatar from './OfficerPip3DAvatar';
import {
  MOOD_COMMENTS,
  MOOD_META,
  PIP_MOODS,
  RUNAWAY_SURRENDER_COMMENT,
  pickMoodComment,
} from '../data/officerPipComments';
import { useOfficerPipMood } from '../hooks/useOfficerPipMood';
import { INTERVIEW_RECORD_EVENT, loadInterviewRecord } from '../utils/interviewStorage';

const SPEECH_COOLDOWN_MS = 2000;
const SPEECH_TIMEOUT_MS = 3400;
const PRIORITY_SPEECH_TIMEOUT_MS = 4600;
const SCROLL_TRIGGER_THRESHOLD_PX = 48;
const SCROLL_PROCESS_THROTTLE_MS = 350;

const IGNORED_INPUT_TYPES = new Set([
  'checkbox',
  'radio',
  'file',
  'button',
  'submit',
  'reset',
  'hidden',
  'range',
  'color',
]);

function isTextEntryElement(element) {
  if (element instanceof HTMLTextAreaElement) {
    return true;
  }
  if (element instanceof HTMLInputElement) {
    return !IGNORED_INPUT_TYPES.has((element.type || 'text').toLowerCase());
  }
  return false;
}

function OfficerPip({ forcedAnnouncement = null, moodState = null, hidden = false }) {
  const { era } = useTimeMachine();
  const eraRef = useRef(era);
  function OfficerPip({
    forcedAnnouncement = null,
    runawayEvent = null,
    formFilledSignal = 0,
    reportSubmittedSignal = 0,
  }) {
    const widgetRef = useRef(null);
    const lastCommentRef = useRef('');
    const lastSpokenAtRef = useRef(0);
    const hideTimerRef = useRef(null);
    const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
    const lastScrollProcessAtRef = useRef(0);
    const lastHoveredElementRef = useRef(null);

    const lastForcedIdRef = useRef(null);
    const lastRunawayIdRef = useRef(null);
    const lastFormFilledRef = useRef(formFilledSignal);
    const lastReportSubmittedRef = useRef(reportSubmittedSignal);

    const activeMoodRef = useRef(PIP_MOODS.HAPPY);

    const [activeComment, setActiveComment] = useState(null);
    const [bubbleKey, setBubbleKey] = useState(0);
    const [shakeBubble, setShakeBubble] = useState(false);
    const [employeeOfTheMonth, setEmployeeOfTheMonth] = useState(
      () => loadInterviewRecord().employeeOfTheMonthUnlocked
    );

    useEffect(() => {
      eraRef.current = era;
    }, [era]);

    useEffect(() => {
      const syncReward = () => {
        setEmployeeOfTheMonth(loadInterviewRecord().employeeOfTheMonthUnlocked);
      };

      window.addEventListener(INTERVIEW_RECORD_EVENT, syncReward);
      window.addEventListener('storage', syncReward);
      return () => {
        window.removeEventListener(INTERVIEW_RECORD_EVENT, syncReward);
        window.removeEventListener('storage', syncReward);
      };
    }, []);

    const showSpeechBubble = useCallback(
      (
        comment,
        {
          updateCooldownTimestamp = true,
          durationMs = SPEECH_TIMEOUT_MS,
          shake = false,
        } = {}
      ) => {
        if (!comment) return;

        if (updateCooldownTimestamp) {
          lastSpokenAtRef.current = Date.now();
        }
        lastCommentRef.current = comment;
        setActiveComment(comment);
        setShakeBubble(shake);
        setBubbleKey((prev) => prev + 1);

        if (hideTimerRef.current) {
          window.clearTimeout(hideTimerRef.current);
        }

        hideTimerRef.current = window.setTimeout(() => {
          setActiveComment(null);
          hideTimerRef.current = null;
        }, durationMs);
      },
      []
    );

    // React to mood state machine transitions with synchronized mood commentary
    const handleMoodEvent = useCallback(
      ({ mood: nextMood, reason, annoyedLevel: level, source }) => {
        activeMoodRef.current = nextMood;

        if (reason === 'idle_timeout') {
          const line = pickMoodComment({
            mood: PIP_MOODS.BORED,
            category: 'enter',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
            shake: true,
          });
          return;
        }

        if (reason === 'bored_pulse') {
          const line = pickMoodComment({
            mood: PIP_MOODS.BORED,
            category: 'idle',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
            shake: true,
          });
          return;
        }

        if (reason === 'tab_return') {
          const line = pickMoodComment({
            mood: PIP_MOODS.MISSED_YOU,
            category: 'enter',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
            shake: false,
          });
          return;
        }

        if (reason === 'runaway_surrender') {
          showSpeechBubble(RUNAWAY_SURRENDER_COMMENT, {
            updateCooldownTimestamp: true,
            durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
            shake: true,
          });
          return;
        }

        if (reason === 'runaway_chase') {
          const line = pickMoodComment({
            mood: PIP_MOODS.ANNOYED,
            category: 'runaway',
            escalationLevel: level,
            source,
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
            shake: true,
          });
          return;
        }

        if (reason === 'recovered_from_bored') {
          const line = pickMoodComment({
            mood: PIP_MOODS.HAPPY,
            category: 'recoveryFromBored',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: SPEECH_TIMEOUT_MS,
            shake: false,
          });
          return;
        }

        if (reason === 'form_filled') {
          const line = pickMoodComment({
            mood: PIP_MOODS.HAPPY,
            category: 'recoveryFromAnnoyed',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: SPEECH_TIMEOUT_MS,
            shake: false,
          });
          return;
        }

        if (reason === 'report_submitted') {
          const line = pickMoodComment({
            mood: PIP_MOODS.HAPPY,
            category: 'reportSubmitted',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
            shake: false,
          });
          return;
        }

        if (reason === 'mascot_poke') {
          const line = pickMoodComment({
            mood: PIP_MOODS.HAPPY,
            category: 'enter',
            lastComment: lastCommentRef.current,
          });
          showSpeechBubble(line, {
            updateCooldownTimestamp: true,
            durationMs: SPEECH_TIMEOUT_MS,
            shake: false,
          });
        }
      },
      [showSpeechBubble]
    );

    const {
      mood,
      moodVersion,
      annoyedLevel,
      triggerRunawayAnnoyance,
      coolDownFromFormFilled,
      celebrateReportSubmitted,
      pokeMascot,
    } = useOfficerPipMood({ onMoodEvent: handleMoodEvent });

    useEffect(() => {
      activeMoodRef.current = mood;
    }, [mood]);

    const triggerEventComment = useCallback(
      (eventType) => {
        const now = Date.now();
        if (now - lastSpokenAtRef.current < SPEECH_COOLDOWN_MS) {
          return;
        }

        const nextComment = pickNextComment(
          eventType,
          lastCommentRef.current,
          eraRef.current
        );
        const currentMood = activeMoodRef.current;
        const nextComment = pickMoodComment({
          mood: currentMood,
          category: 'actions',
          eventType,
          lastComment: lastCommentRef.current,
        });
        if (!nextComment) return;

        showSpeechBubble(nextComment, {
          updateCooldownTimestamp: true,
          durationMs: SPEECH_TIMEOUT_MS,
          shake: currentMood === PIP_MOODS.ANNOYED || currentMood === PIP_MOODS.BORED,
        });
      },
      [showSpeechBubble]
    );

    // Brief patrol greeting on initial mount without blocking the first user interaction.
    useEffect(() => {
      const initialTimer = window.setTimeout(() => {
        if (lastSpokenAtRef.current === 0) {
          showSpeechBubble(MOOD_COMMENTS[PIP_MOODS.HAPPY].greeting, {
            updateCooldownTimestamp: false,
            durationMs: SPEECH_TIMEOUT_MS,
          });
        }
      }, 350);

      return () => {
        window.clearTimeout(initialTimer);
      };
    }, [showSpeechBubble]);

    // Trigger ANNOYED state directly when user chases the Drop 1 Runaway Button (Hero or Modal)
    useEffect(() => {
      if (!runawayEvent?.id || lastRunawayIdRef.current === runawayEvent.id) return;
      lastRunawayIdRef.current = runawayEvent.id;

      const timer = window.setTimeout(() => {
        triggerRunawayAnnoyance({
          attempt: runawayEvent.attempt,
          source: runawayEvent.source || 'hero',
          surrendered: Boolean(runawayEvent.surrendered),
        });
      }, 0);

      return () => window.clearTimeout(timer);
    }, [runawayEvent, triggerRunawayAnnoyance]);

    // Cool down from ANNOYED back to HAPPY once required civic report fields are filled
    useEffect(() => {
      if (formFilledSignal === lastFormFilledRef.current) return;
      lastFormFilledRef.current = formFilledSignal;

      const timer = window.setTimeout(() => {
        coolDownFromFormFilled();
      }, 0);

      return () => window.clearTimeout(timer);
    }, [formFilledSignal, coolDownFromFormFilled]);

    // Celebrate with HAPPY bounce + line whenever a civic report is actively submitted
    useEffect(() => {
      if (reportSubmittedSignal === lastReportSubmittedRef.current) return;
      lastReportSubmittedRef.current = reportSubmittedSignal;

      const timer = window.setTimeout(() => {
        celebrateReportSubmitted();
      }, 0);

      return () => window.clearTimeout(timer);
    }, [reportSubmittedSignal, celebrateReportSubmitted]);

    // Handle any explicit high-priority forced announcements.
    useEffect(() => {
      if (!forcedAnnouncement?.id || !forcedAnnouncement?.text) return;
      if (lastForcedIdRef.current === forcedAnnouncement.id) return;

      lastForcedIdRef.current = forcedAnnouncement.id;
      const announceTimer = window.setTimeout(() => {
        showSpeechBubble(forcedAnnouncement.text, {
          updateCooldownTimestamp: true,
          durationMs: PRIORITY_SPEECH_TIMEOUT_MS,
        });
      }, 0);

      return () => {
        window.clearTimeout(announceTimer);
      };
    }, [forcedAnnouncement, showSpeechBubble]);

    // Register and clean up the five Drop 1 commentator event listeners once.
    useEffect(() => {
      const handleClick = (event) => {
        const interactiveTarget =
          event.target instanceof Element ? event.target.closest('button, a, [role="button"]') : null;
        if (!interactiveTarget) return;
        if (widgetRef.current?.contains(interactiveTarget)) return;
        triggerEventComment('click');
      };

      const handleScroll = () => {
        const now = Date.now();
        if (now - lastScrollProcessAtRef.current < SCROLL_PROCESS_THROTTLE_MS) {
          return;
        }

        const currentY = window.scrollY;
        if (Math.abs(currentY - lastScrollYRef.current) < SCROLL_TRIGGER_THRESHOLD_PX) {
          return;
        }

        lastScrollYRef.current = currentY;
        lastScrollProcessAtRef.current = now;
        triggerEventComment('scroll');
      };

      const handleInput = (event) => {
        if (!isTextEntryElement(event.target)) return;
        // Intentionally ignore event.target.value / event.data to never capture typed text.
        triggerEventComment('typing');
      };

      const handlePointerOver = (event) => {
        if (event.pointerType === 'touch') return;

        const hoveredTarget =
          event.target instanceof Element
            ? event.target.closest('img, button, a, input, select, textarea, [role="button"]')
            : null;

        if (!hoveredTarget) return;
        if (widgetRef.current?.contains(hoveredTarget)) return;
        if (event.relatedTarget instanceof Node && hoveredTarget.contains(event.relatedTarget)) {
          return;
        }
        if (lastHoveredElementRef.current === hoveredTarget) return;

        lastHoveredElementRef.current = hoveredTarget;
        triggerEventComment('hover');
      };

      const handleCopy = () => {
        // Intentionally avoid reading selection or clipboard contents.
        triggerEventComment('copy');
      };

      document.addEventListener('click', handleClick);
      window.addEventListener('scroll', handleScroll, { passive: true });
      document.addEventListener('input', handleInput);
      document.addEventListener('pointerover', handlePointerOver);
      document.addEventListener('copy', handleCopy);

      return () => {
        document.removeEventListener('click', handleClick);
        window.removeEventListener('scroll', handleScroll);
        document.removeEventListener('input', handleInput);
        document.removeEventListener('pointerover', handlePointerOver);
        document.removeEventListener('copy', handleCopy);

        if (hideTimerRef.current) {
          window.clearTimeout(hideTimerRef.current);
          hideTimerRef.current = null;
        }
      };
    }, [triggerEventComment]);

    const moodMeta = MOOD_META[mood] || MOOD_META[PIP_MOODS.HAPPY];

    return (
      <aside
        ref={widgetRef}
        aria-label="Officer Pip mascot assistant"
        aria-hidden={hidden || undefined}
        className={`officer-pip-enter pointer-events-none fixed bottom-3 right-3 z-30 flex flex-col items-end transition-opacity duration-300 sm:bottom-5 sm:right-5 ${hidden ? 'invisible opacity-0' : 'opacity-100'
          }`}
        aria-label="Officer Pip 3D mascot assistant"
        className="officer-pip-enter pointer-events-none fixed bottom-3 right-3 z-30 flex flex-col items-end sm:bottom-5 sm:right-5"
      >
        {/* Mood-Matched Speech Bubble */}
        {activeComment && (
          <div
            key={bubbleKey}
            role="status"
            aria-live="polite"
            className="pip-bubble-enter tm-pip-bubble relative mb-2 w-max max-w-[min(15.5rem,calc(100vw-1.5rem))] rounded-lg border border-[#4E7DB1]/45 bg-[#191E27]/95 px-3.5 py-2.5 text-xs font-medium leading-snug text-[#EEF1F5] shadow-lg backdrop-blur-sm sm:max-w-[17rem]"
            className={`${shakeBubble ? 'pip-bubble-shake' : 'pip-bubble-enter'
              } relative mb-1.5 w-max max-w-[min(15.75rem,calc(100vw-1.5rem))] rounded-xl border ${moodMeta.bubbleBorderClasses
              } bg-[#191E27]/95 px-3.5 py-2.5 text-xs font-medium leading-snug text-[#EEF1F5] shadow-xl backdrop-blur-md transition-colors duration-300 sm:max-w-[17.5rem]`}
          >
            <p>{activeComment}</p>
            <span
              aria-hidden="true"
              className="tm-pip-bubble-tail absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 border-b border-r border-[#4E7DB1]/45 bg-[#191E27]"
              className={`absolute -bottom-1.5 right-8 h-3 w-3 rotate-45 border-b border-r ${moodMeta.tailBorderClasses} bg-[#191E27] transition-colors duration-300`}
            />
          </div>
        )}

        {/* 3D Officer Pip Mascot + Attached Mood Status Pill */}
        <div className="flex flex-col items-center">
          <div className="tm-holo-frame">
            <img
              src={officerPipImage}
              alt="Officer Pip, CivicSense bunny police officer mascot holding a clipboard"
              width={935}
              height={1024}
              draggable={false}
              className="tm-pip-portrait h-auto w-20 select-none object-contain sm:w-24 md:w-28"
            />
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-end gap-1">
            {moodState && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold tracking-wider shadow-sm ${moodState.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${moodState.dotClass}`} aria-hidden="true" />
                {moodState.label}
              </span>
            )}
            {employeeOfTheMonth && (
              <span className="tm-pip-nameplate inline-flex items-center gap-1 rounded-full border border-[#FF7A00]/70 bg-[#1F1E1E]/95 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#FFF0E2] shadow-sm">
                <Award className="h-3 w-3 text-[#FF7A00]" aria-hidden="true" />
                EMPLOYEE OF THE MONTH
              </span>
            )}
            <span className="tm-pip-nameplate inline-flex items-center gap-1.5 rounded-full border border-[#4E7DB1]/50 bg-[#191E27]/95 px-2.5 py-0.5 text-[11px] font-semibold tracking-tight text-[#EEF1F5] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3E8E87]" aria-hidden="true" />
              Officer Pip
            </span>
            <OfficerPip3DAvatar
              mood={mood}
              moodVersion={moodVersion}
              annoyedLevel={annoyedLevel}
              onClick={pokeMascot}
            />
            {/* Nameplate + Color-Coded Mood Status Pill/Badge + Interview Reward */}
            <div className="pointer-events-auto -mt-1 flex flex-col items-center gap-1">
              <span
                key={`badge-${mood}-${annoyedLevel}`}
                data-testid="officer-pip-mood-badge"
                className={`pip-badge-pop inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-md backdrop-blur-sm transition-colors duration-300 ${moodMeta.badgeClasses}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${moodMeta.dotClasses} ${mood === PIP_MOODS.ANNOYED || mood === PIP_MOODS.MISSED_YOU
                      ? 'animate-ping'
                      : ''
                    }`}
                  aria-hidden="true"
                />
                <span>{moodMeta.label}</span>
                {mood === PIP_MOODS.ANNOYED && annoyedLevel >= 2 && (
                  <span
                    aria-label={`Annoyance level ${annoyedLevel} of 3`}
                    className="ml-0.5 inline-flex items-center gap-0.5"
                  >
                    {[1, 2, 3].map((pip) => (
                      <span
                        key={pip}
                        className={`h-1 w-1 rounded-full ${pip <= annoyedLevel ? 'bg-rose-400' : 'bg-rose-400/25'
                          }`}
                      />
                    ))}
                  </span>
                )}
              </span>

              <div className="flex flex-wrap items-center justify-center gap-1">
                {employeeOfTheMonth && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#FF7A00]/70 bg-[#1F1E1E]/95 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#FFF0E2] shadow-sm">
                    <Award className="h-3 w-3 text-[#FF7A00]" aria-hidden="true" />
                    EMPLOYEE OF THE MONTH
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-[#4E7DB1]/40 bg-[#191E27]/95 px-2 py-0.5 text-[10px] font-semibold tracking-tight text-[#CBD3DF] shadow-sm">
                  Officer Pip
                </span>
              </div>
            </div>
          </div>
      </aside>
    );
  }

  export default OfficerPip;
