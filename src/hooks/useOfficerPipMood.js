import { useCallback, useEffect, useRef, useState } from 'react';
import { PIP_MOODS } from '../data/officerPipComments';

export const IDLE_TO_BORED_MS = 15_000;
export const MISSED_YOU_DURATION_MS = 4_500;
export const ANNOYED_COOLDOWN_MS = 6_000;
const BORED_ATTENTION_INTERVAL_MS = 9_500;
const BORED_MOUSEMOVE_GRACE_MS = 650;
const BORED_MOUSEMOVE_WAKE_DISTANCE_PX = 18;
const MOUSEMOVE_RESET_THROTTLE_MS = 250;

/**
 * State machine hook managing Officer Pip's 4 real-time moods:
 * - HAPPY (default, report submission, active recovery)
 * - BORED (15s inactivity across mousemove, keydown, scroll, click)
 * - MISSED YOU (returning to tab via document visibilitychange, ~4.5s)
 * - ANNOYED (chasing the runaway button; escalates at 2-3 chases; cools down in ~6s or when form filled)
 */
export function useOfficerPipMood({ onMoodEvent } = {}) {
  const [moodState, setMoodState] = useState({
    mood: PIP_MOODS.HAPPY,
    moodVersion: 0,
    annoyedLevel: 0,
    boredPulse: 0,
  });

  const moodRef = useRef(PIP_MOODS.HAPPY);
  const annoyedLevelRef = useRef(0);
  const onMoodEventRef = useRef(onMoodEvent);

  const idleTimerRef = useRef(null);
  const missedReturnTimerRef = useRef(null);
  const annoyedCooldownTimerRef = useRef(null);
  const boredIntervalRef = useRef(null);

  const wasHiddenRef = useRef(false);
  const enteredBoredAtRef = useRef(0);
  const boredAnchorPointerRef = useRef(null);
  const lastMouseResetAtRef = useRef(0);

  useEffect(() => {
    onMoodEventRef.current = onMoodEvent;
  }, [onMoodEvent]);

  const clearTimer = (ref) => {
    if (ref.current) {
      window.clearTimeout(ref.current);
      ref.current = null;
    }
  };

  const clearBoredInterval = () => {
    if (boredIntervalRef.current) {
      window.clearInterval(boredIntervalRef.current);
      boredIntervalRef.current = null;
    }
  };

  const emitMoodEvent = useCallback((payload) => {
    if (typeof onMoodEventRef.current === 'function') {
      onMoodEventRef.current(payload);
    }
  }, []);

  const transitionToMood = useCallback(
    (nextMood, { reason = 'state_change', annoyedLevel = 0, source = 'hero', forceRetrigger = false } = {}) => {
      const previousMood = moodRef.current;
      const shouldUpdate = forceRetrigger || previousMood !== nextMood || annoyedLevelRef.current !== annoyedLevel;
      if (!shouldUpdate) return;

      moodRef.current = nextMood;
      annoyedLevelRef.current = annoyedLevel;

      if (nextMood === PIP_MOODS.BORED) {
        enteredBoredAtRef.current = Date.now();
        boredAnchorPointerRef.current = null;
      } else {
        clearBoredInterval();
      }

      setMoodState((prev) => ({
        mood: nextMood,
        moodVersion: prev.moodVersion + 1,
        annoyedLevel,
        boredPulse: nextMood === PIP_MOODS.BORED ? prev.boredPulse + 1 : 0,
      }));

      emitMoodEvent({
        mood: nextMood,
        previousMood,
        reason,
        annoyedLevel,
        source,
      });
    },
    [emitMoodEvent]
  );

  const scheduleIdleTimer = useCallback(() => {
    clearTimer(idleTimerRef);

    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return;
    }

    idleTimerRef.current = window.setTimeout(() => {
      if (document.visibilityState === 'hidden') return;
      if (moodRef.current === PIP_MOODS.BORED) return;

      clearTimer(missedReturnTimerRef);
      clearTimer(annoyedCooldownTimerRef);
      transitionToMood(PIP_MOODS.BORED, {
        reason: 'idle_timeout',
        annoyedLevel: 0,
      });

      clearBoredInterval();
      boredIntervalRef.current = window.setInterval(() => {
        if (moodRef.current !== PIP_MOODS.BORED || document.visibilityState === 'hidden') {
          clearBoredInterval();
          return;
        }
        setMoodState((prev) => ({
          ...prev,
          boredPulse: prev.boredPulse + 1,
        }));
        emitMoodEvent({
          mood: PIP_MOODS.BORED,
          previousMood: PIP_MOODS.BORED,
          reason: 'bored_pulse',
          annoyedLevel: 0,
        });
      }, BORED_ATTENTION_INTERVAL_MS);
    }, IDLE_TO_BORED_MS);
  }, [emitMoodEvent, transitionToMood]);

  // Global inactivity & visibilitychange listeners
  useEffect(() => {
    scheduleIdleTimer();

    const handleActivity = (activityType, event) => {
      if (document.visibilityState === 'hidden') return;

      if (moodRef.current === PIP_MOODS.BORED) {
        if (activityType === 'mousemove') {
          const now = Date.now();
          if (now - enteredBoredAtRef.current < BORED_MOUSEMOVE_GRACE_MS) {
            return;
          }
          const point = { x: event.clientX, y: event.clientY };
          if (!boredAnchorPointerRef.current) {
            boredAnchorPointerRef.current = point;
            return;
          }
          const distance = Math.hypot(
            point.x - boredAnchorPointerRef.current.x,
            point.y - boredAnchorPointerRef.current.y
          );
          if (distance < BORED_MOUSEMOVE_WAKE_DISTANCE_PX) {
            return;
          }
        }

        transitionToMood(PIP_MOODS.HAPPY, {
          reason: 'recovered_from_bored',
          annoyedLevel: 0,
        });
        scheduleIdleTimer();
        return;
      }

      if (activityType === 'mousemove') {
        const now = Date.now();
        if (now - lastMouseResetAtRef.current < MOUSEMOVE_RESET_THROTTLE_MS) {
          return;
        }
        lastMouseResetAtRef.current = now;
      }

      scheduleIdleTimer();
    };

    const onMouseMove = (event) => handleActivity('mousemove', event);
    const onKeyDown = (event) => handleActivity('keydown', event);
    const onScroll = (event) => handleActivity('scroll', event);
    const onClick = (event) => handleActivity('click', event);

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHiddenRef.current = true;
        clearTimer(idleTimerRef);
        clearBoredInterval();
        return;
      }

      if (document.visibilityState === 'visible' && wasHiddenRef.current) {
        wasHiddenRef.current = false;
        clearTimer(annoyedCooldownTimerRef);
        clearTimer(missedReturnTimerRef);
        clearBoredInterval();

        transitionToMood(PIP_MOODS.MISSED_YOU, {
          reason: 'tab_return',
          annoyedLevel: 0,
          forceRetrigger: true,
        });

        scheduleIdleTimer();

        missedReturnTimerRef.current = window.setTimeout(() => {
          missedReturnTimerRef.current = null;
          if (moodRef.current === PIP_MOODS.MISSED_YOU) {
            transitionToMood(PIP_MOODS.HAPPY, {
              reason: 'missed_you_settled',
              annoyedLevel: 0,
            });
          }
        }, MISSED_YOU_DURATION_MS);
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      clearTimer(idleTimerRef);
      clearTimer(missedReturnTimerRef);
      clearTimer(annoyedCooldownTimerRef);
      clearBoredInterval();
    };
  }, [scheduleIdleTimer, transitionToMood]);

  const triggerRunawayAnnoyance = useCallback(
    ({ attempt = 1, source = 'hero', surrendered = false } = {}) => {
      clearTimer(missedReturnTimerRef);
      clearTimer(annoyedCooldownTimerRef);
      clearBoredInterval();
      scheduleIdleTimer();

      const nextLevel = Math.min(3, Math.max(1, annoyedLevelRef.current + 1, attempt));

      transitionToMood(PIP_MOODS.ANNOYED, {
        reason: surrendered ? 'runaway_surrender' : 'runaway_chase',
        annoyedLevel: nextLevel,
        source,
        forceRetrigger: true,
      });

      annoyedCooldownTimerRef.current = window.setTimeout(() => {
        annoyedCooldownTimerRef.current = null;
        if (moodRef.current === PIP_MOODS.ANNOYED) {
          transitionToMood(PIP_MOODS.HAPPY, {
            reason: 'annoyed_cooldown',
            annoyedLevel: 0,
          });
        }
      }, ANNOYED_COOLDOWN_MS);
    },
    [scheduleIdleTimer, transitionToMood]
  );

  const coolDownFromFormFilled = useCallback(() => {
    scheduleIdleTimer();
    if (moodRef.current !== PIP_MOODS.ANNOYED) return;

    clearTimer(annoyedCooldownTimerRef);
    transitionToMood(PIP_MOODS.HAPPY, {
      reason: 'form_filled',
      annoyedLevel: 0,
    });
  }, [scheduleIdleTimer, transitionToMood]);

  const celebrateReportSubmitted = useCallback(() => {
    clearTimer(missedReturnTimerRef);
    clearTimer(annoyedCooldownTimerRef);
    clearBoredInterval();
    scheduleIdleTimer();

    transitionToMood(PIP_MOODS.HAPPY, {
      reason: 'report_submitted',
      annoyedLevel: 0,
      forceRetrigger: true,
    });
  }, [scheduleIdleTimer, transitionToMood]);

  const pokeMascot = useCallback(() => {
    scheduleIdleTimer();
    if (moodRef.current === PIP_MOODS.BORED) {
      transitionToMood(PIP_MOODS.HAPPY, {
        reason: 'recovered_from_bored',
        annoyedLevel: 0,
      });
      return;
    }

    if (moodRef.current === PIP_MOODS.HAPPY) {
      transitionToMood(PIP_MOODS.HAPPY, {
        reason: 'mascot_poke',
        annoyedLevel: 0,
        forceRetrigger: true,
      });
    }
  }, [scheduleIdleTimer, transitionToMood]);

  return {
    mood: moodState.mood,
    moodVersion: moodState.moodVersion,
    annoyedLevel: moodState.annoyedLevel,
    boredPulse: moodState.boredPulse,
    triggerRunawayAnnoyance,
    coolDownFromFormFilled,
    celebrateReportSubmitted,
    pokeMascot,
  };
}
