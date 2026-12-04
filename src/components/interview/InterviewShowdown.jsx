import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Clock,
  Flame,
  Landmark,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import officerPipImage from '../../assets/officer-pip.png';
import rivetInterviewerImage from '../../assets/rivet-interviewer.png';
import {
  buildShuffledDeck,
  DAMAGE_RULES,
  DEFAULT_DIFFICULTY,
  DIFFICULTY_MODES,
  shuffleArray,
} from '../../data/interviewData';
import { getMoodFromConfidence } from '../../utils/interviewMood';
import { loadInterviewRecord, recordMatchOutcome } from '../../utils/interviewStorage';
import AnswerCard from './AnswerCard';
import HealthBar from './HealthBar';
import ResultScreen from './ResultScreen';
import TypewriterText from './TypewriterText';
import EraBanner from '../EraBanner';
import TimeMachineSwitch from '../TimeMachineSwitch';

const FEEDBACK_ADVANCE_MS = 2300;
const TIMER_TICK_MS = 100;

function createInitialMatchState() {
  return {
    deck: buildShuffledDeck(),
    roundIndex: 0,
    pipConfidence: 100,
    rivetPatience: 100,
    wittyStreak: 0,
    bestComboInMatch: 0,
    counterUsed: false,
    phase: 'typing', // 'typing' | 'answering' | 'feedback' | 'result'
    outcome: null, // 'win' | 'loss' | null
    selectedAnswerId: null,
    revealedKey: null,
    feedbackInfo: null,
    pipHitEvent: null,
    rivetHitEvent: null,
    newlyUnlockedBadge: false,
  };
}

function InterviewShowdown({ onNavigate }) {
  const [difficultyId, setDifficultyId] = useState(DEFAULT_DIFFICULTY);
  const difficulty = DIFFICULTY_MODES[difficultyId] || DIFFICULTY_MODES.normal;

  const [match, setMatch] = useState(() => createInitialMatchState());
  const [record, setRecord] = useState(() => loadInterviewRecord());
  const [remainingMs, setRemainingMs] = useState(() => difficulty.seconds * 1000);

  const matchRef = useRef(match);
  const roundResolvedRef = useRef(false);
  const advanceTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);
  const deadlineRef = useRef(0);
  const hitNonceRef = useRef(0);
  const matchOutcomeRecordedRef = useRef(false);

  useEffect(() => {
    matchRef.current = match;
  }, [match]);

  const currentQuestion =
    match.deck[match.roundIndex % match.deck.length] || match.deck[0];

  const clearAllTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (countdownTimerRef.current) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const startFreshMatch = useCallback(
    (nextDifficultyId = difficultyId) => {
      clearAllTimers();
      roundResolvedRef.current = false;
      matchOutcomeRecordedRef.current = false;
      const nextDiff = DIFFICULTY_MODES[nextDifficultyId] || DIFFICULTY_MODES.normal;
      setRemainingMs(nextDiff.seconds * 1000);
      setMatch(createInitialMatchState());
    },
    [clearAllTimers, difficultyId]
  );

  const handleDifficultyChange = (nextDifficultyId) => {
    if (nextDifficultyId === difficultyId) return;
    setDifficultyId(nextDifficultyId);
    startFreshMatch(nextDifficultyId);
  };

  const handleTypewriterComplete = useCallback(() => {
    setMatch((prev) => {
      if (prev.phase !== 'typing') return prev;
      return { ...prev, phase: 'answering' };
    });
  }, []);

  const finalizeRound = useCallback(
    ({
      selectedAnswerId,
      revealedKey,
      patienceDelta,
      confidenceDelta,
      rivetLine,
      pipReaction,
      nextWittyStreak,
      isCombo,
      usedCounter,
    }) => {
      const prev = matchRef.current;
      if (roundResolvedRef.current || prev.phase !== 'answering') return;
      roundResolvedRef.current = true;
      clearAllTimers();

      hitNonceRef.current += 1;
      const hitId = hitNonceRef.current;

      const nextConfidence = Math.max(0, prev.pipConfidence + confidenceDelta);
      const nextPatience = Math.max(0, prev.rivetPatience + patienceDelta);
      const nextBestCombo = Math.max(prev.bestComboInMatch, nextWittyStreak);

      const nextPipHit =
        confidenceDelta < 0
          ? {
              id: hitId,
              type: 'confidence-hit',
              deltaLabel: `${confidenceDelta} Confidence`,
            }
          : null;

      const nextRivetHit =
        patienceDelta < 0
          ? {
              id: hitId,
              type: isCombo ? 'combo' : 'patience-hit',
              deltaLabel: isCombo
                ? `${patienceDelta} Patience (x2 COMBO!)`
                : `${patienceDelta} Patience`,
            }
          : null;

      const matchEnded = nextPatience <= 0 || nextConfidence <= 0;
      const outcome = nextPatience <= 0 ? 'win' : nextConfidence <= 0 ? 'loss' : null;

      let newlyUnlockedBadge = false;
      if (matchEnded && !matchOutcomeRecordedRef.current) {
        matchOutcomeRecordedRef.current = true;
        const hadBadgeBefore = loadInterviewRecord().employeeOfTheMonthUnlocked;
        const updatedRecord = recordMatchOutcome({
          won: outcome === 'win',
          bestComboInMatch: nextBestCombo,
        });
        setRecord(updatedRecord);
        newlyUnlockedBadge = outcome === 'win' && !hadBadgeBefore;
      }

      setMatch((current) => ({
        ...current,
        pipConfidence: nextConfidence,
        rivetPatience: nextPatience,
        wittyStreak: nextWittyStreak,
        bestComboInMatch: nextBestCombo,
        counterUsed: current.counterUsed || usedCounter,
        phase: 'feedback',
        outcome,
        selectedAnswerId,
        revealedKey,
        pipHitEvent: nextPipHit,
        rivetHitEvent: nextRivetHit,
        newlyUnlockedBadge,
        feedbackInfo: {
          rivetLine,
          pipReaction,
          isCombo,
          usedCounter,
          timedOut: revealedKey === 'timeout',
          revealedKey,
        },
      }));
    },
    [clearAllTimers]
  );

  const handleAdvanceRound = useCallback(() => {
    clearAllTimers();
    setMatch((prev) => {
      if (prev.phase !== 'feedback') return prev;

      if (prev.outcome) {
        return {
          ...prev,
          phase: 'result',
        };
      }

      const nextRoundIndex = prev.roundIndex + 1;
      const nextDeck =
        nextRoundIndex < prev.deck.length
          ? prev.deck
          : prev.deck.map((item) => ({
              ...item,
              answers: shuffleArray(item.answers),
            }));

      roundResolvedRef.current = false;
      return {
        ...prev,
        deck: nextDeck,
        roundIndex: nextRoundIndex,
        phase: 'typing',
        selectedAnswerId: null,
        revealedKey: null,
        feedbackInfo: null,
      };
    });
    setRemainingMs(difficulty.seconds * 1000);
  }, [clearAllTimers, difficulty.seconds]);

  // Auto-advance cleanly after feedback beat.
  useEffect(() => {
    if (match.phase !== 'feedback') return undefined;

    advanceTimerRef.current = window.setTimeout(() => {
      handleAdvanceRound();
    }, FEEDBACK_ADVANCE_MS);

    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, [match.phase, handleAdvanceRound]);

  // Countdown starts ONLY after typewriter finishes ('answering' phase).
  useEffect(() => {
    if (match.phase !== 'answering') return undefined;

    const totalMs = difficulty.seconds * 1000;
    deadlineRef.current = Date.now() + totalMs;

    const initialReset = window.setTimeout(() => {
      setRemainingMs(totalMs);
    }, 0);

    countdownTimerRef.current = window.setInterval(() => {
      const left = Math.max(0, deadlineRef.current - Date.now());
      setRemainingMs(left);

      if (left <= 0) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
        finalizeRound({
          selectedAnswerId: null,
          revealedKey: 'timeout',
          patienceDelta: DAMAGE_RULES.timeout.patienceDelta,
          confidenceDelta: DAMAGE_RULES.timeout.confidenceDelta,
          rivetLine: currentQuestion.timeoutLine,
          pipReaction: currentQuestion.timeoutPipReaction,
          nextWittyStreak: 0,
          isCombo: false,
          usedCounter: false,
        });
      }
    }, TIMER_TICK_MS);

    return () => {
      window.clearTimeout(initialReset);
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [match.phase, difficulty.seconds, currentQuestion, finalizeRound]);

  const handleSelectAnswer = useCallback(
    (answer) => {
      if (match.phase !== 'answering' || roundResolvedRef.current) return;

      if (answer.type === 'witty') {
        const nextStreak = match.wittyStreak + 1;
        const isCombo = nextStreak >= 3 && nextStreak % 3 === 0;
        const rule = isCombo ? DAMAGE_RULES.wittyCombo : DAMAGE_RULES.witty;

        finalizeRound({
          selectedAnswerId: answer.id,
          revealedKey: isCombo ? 'wittyCombo' : 'witty',
          patienceDelta: rule.patienceDelta,
          confidenceDelta: rule.confidenceDelta,
          rivetLine: isCombo
            ? "THREE witty comebacks in a row?! Stop, my tablet's overheating!"
            : answer.rivetLine,
          pipReaction: isCombo ? 'WITTY COMBO x3! Double damage!' : answer.pipReaction,
          nextWittyStreak: nextStreak,
          isCombo,
          usedCounter: false,
        });
        return;
      }

      const rule = answer.type === 'safe' ? DAMAGE_RULES.safe : DAMAGE_RULES.cringe;
      finalizeRound({
        selectedAnswerId: answer.id,
        revealedKey: answer.type,
        patienceDelta: rule.patienceDelta,
        confidenceDelta: rule.confidenceDelta,
        rivetLine: answer.rivetLine,
        pipReaction: answer.pipReaction,
        nextWittyStreak: 0,
        isCombo: false,
        usedCounter: false,
      });
    },
    [match.phase, match.wittyStreak, finalizeRound]
  );

  const counterUnlocked = match.wittyStreak >= 2 && !match.counterUsed;
  const showCounterCard =
    counterUnlocked ||
    (match.phase === 'feedback' && match.selectedAnswerId === 'counter-question');

  const handleSelectCounterQuestion = useCallback(() => {
    if (match.phase !== 'answering' || !counterUnlocked || roundResolvedRef.current) return;

    finalizeRound({
      selectedAnswerId: 'counter-question',
      revealedKey: 'counter',
      patienceDelta: DAMAGE_RULES.counter.patienceDelta,
      confidenceDelta: DAMAGE_RULES.counter.confidenceDelta,
      rivetLine: currentQuestion.counterQuestion.rivetLine,
      pipReaction: currentQuestion.counterQuestion.pipReaction,
      nextWittyStreak: 0,
      isCombo: false,
      usedCounter: true,
    });
  }, [match.phase, counterUnlocked, currentQuestion, finalizeRound]);

  // Number-key shortcuts (1-3, plus 4 when Counter-Question is unlocked) during answering phase.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (match.phase !== 'answering') return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

      if (event.key === '1' && currentQuestion.answers[0]) {
        event.preventDefault();
        handleSelectAnswer(currentQuestion.answers[0]);
      } else if (event.key === '2' && currentQuestion.answers[1]) {
        event.preventDefault();
        handleSelectAnswer(currentQuestion.answers[1]);
      } else if (event.key === '3' && currentQuestion.answers[2]) {
        event.preventDefault();
        handleSelectAnswer(currentQuestion.answers[2]);
      } else if (event.key === '4' && counterUnlocked) {
        event.preventDefault();
        handleSelectCounterQuestion();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    match.phase,
    currentQuestion,
    counterUnlocked,
    handleSelectAnswer,
    handleSelectCounterQuestion,
  ]);

  const pipMood = getMoodFromConfidence(match.pipConfidence);
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const timerPercent = Math.max(0, Math.min(100, (remainingMs / (difficulty.seconds * 1000)) * 100));
  const timerUrgent = match.phase === 'answering' && secondsLeft <= 3;

  return (
    <div className="min-h-dvh bg-[#111318] pb-28 text-[#EEF1F5] sm:pb-24">
      {/* Top Showdown Header */}
      <header className="tm-takeover-navbar sticky top-0 z-40 border-b border-[#FF7A00]/25 bg-[#1F1E1E]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* BlockBeacon Rival Branding + Back Link */}
          <div className="flex items-center gap-3">
            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('/');
              }}
              aria-label="Back to CivicSense portal"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-white/15 bg-[#111318] px-2.5 py-1.5 text-xs font-medium text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#8AB4E1]" aria-hidden="true" />
              <span className="hidden sm:inline">CivicSense</span>
            </a>

            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FF7A00] text-base font-black text-[#1F1E1E] shadow-sm">
                B
              </span>
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tracking-tight text-[#FFF0E2]">
                  Block<span className="text-[#FF7A00]">Beacon</span>
                </span>
                <span className="block text-[11px] font-medium text-[#FFF0E2]/70">
                  The Rival Civic Platform
                </span>
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="order-last w-full text-center lg:order-none lg:w-auto">
            <h1 className="text-base font-extrabold tracking-tight text-[#FFF0E2] sm:text-xl">
              Hire or Fire:{' '}
              <span className="text-[#FF7A00]">Interview Showdown</span>
            </h1>
          </div>

          {/* Difficulty Selector, Era Switch & Rematch */}
          <div className="flex flex-wrap items-center gap-2">
            <TimeMachineSwitch compact />

            <div
              role="group"
              aria-label="Difficulty level"
              className="inline-flex rounded-md border border-white/15 bg-[#111318] p-0.5"
            >
              {Object.values(DIFFICULTY_MODES).map((mode) => {
                const isActive = difficultyId === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleDifficultyChange(mode.id)}
                    title={mode.description}
                    className={`min-h-8 cursor-pointer rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#FF7A00] text-[#1F1E1E]'
                        : 'text-[#CBD3DF] hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => startFreshMatch()}
              title="Restart match"
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#FF7A00]/40 bg-[#111318] px-2.5 py-1.5 text-xs font-semibold text-[#FFF0E2] transition-colors hover:border-[#FF7A00] hover:bg-[#FF7A00]/15"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#FF7A00]" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
        <EraBanner />
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        {/* Persistent Career Record & CivicSense vs BlockBeacon Strip */}
        <div className="tm-panel flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#191E27] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#CBD3DF]">
            <Landmark className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
            <span>
              <strong className="text-[#EEF1F5]">Officer Pip</strong> (CivicSense) vs{' '}
              <strong className="text-[#FF7A00]">Rivet</strong> (BlockBeacon)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-mono text-[#CBD3DF]">
            <span className="inline-flex items-center gap-1">
              <Trophy className="h-3.5 w-3.5 text-[#8DD1CA]" aria-hidden="true" />
              W: <strong className="text-[#EEF1F5]">{record.wins}</strong>
            </span>
            <span>
              L: <strong className="text-[#EEF1F5]">{record.losses}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-[#FF7A00]" aria-hidden="true" />
              Best Combo: <strong className="text-[#FFF0E2]">{record.bestWittyCombo}</strong>
            </span>
            {record.employeeOfTheMonthUnlocked && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#FF7A00]/50 bg-[#FF7A00]/15 px-2.5 py-0.5 font-sans text-[11px] font-bold text-[#FFF0E2]">
                <Award className="h-3 w-3 text-[#FF7A00]" aria-hidden="true" />
                EMPLOYEE OF THE MONTH
              </span>
            )}
          </div>
        </div>

        {/* Confidence & Patience Meters + Round Indicator */}
        <section
          aria-label="Interview meters and round indicator"
          className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-12"
        >
          <div className="md:col-span-5">
            <HealthBar
              label="Officer Pip"
              roleLabel="· Confidence"
              value={match.pipConfidence}
              accent="blue"
              avatarSrc={officerPipImage}
              avatarAlt="Officer Pip avatar"
              mood={pipMood}
              hitEvent={match.pipHitEvent}
            />
          </div>

          {/* Round & Combo Center Indicator */}
          <div className="tm-panel flex flex-col items-center justify-center rounded-lg border border-[#FF7A00]/35 bg-[#1F1E1E] px-4 py-3 text-center md:col-span-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">
              Round {match.roundIndex + 1}
            </span>
            <span className="mt-0.5 text-xs font-medium text-[#FFF0E2]/80">
              {difficulty.label} · {difficulty.seconds}s
            </span>
            <div className="mt-2 flex items-center gap-1.5" aria-label={`Witty streak ${match.wittyStreak} of 3`}>
              {[0, 1, 2].map((index) => (
                <span
                  key={index}
                  className={`h-2 w-5 rounded-full transition-colors ${
                    index < match.wittyStreak
                      ? 'bg-[#FF7A00]'
                      : 'bg-white/15'
                  }`}
                />
              ))}
            </div>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#FFF0E2]/70">
              {match.wittyStreak >= 2
                ? 'Combo Ready!'
                : `Witty Streak ${match.wittyStreak}/3`}
            </span>
          </div>

          <div className="md:col-span-5">
            <HealthBar
              label="Rivet"
              roleLabel="· Patience"
              value={match.rivetPatience}
              accent="orange"
              avatarSrc={rivetInterviewerImage}
              avatarAlt="Rivet interviewer avatar"
              hitEvent={match.rivetHitEvent}
            />
          </div>
        </section>

        {match.phase === 'result' ? (
          <ResultScreen
            outcome={match.outcome}
            pipConfidence={match.pipConfidence}
            rivetPatience={match.rivetPatience}
            roundsPlayed={match.roundIndex + 1}
            bestComboInMatch={match.bestComboInMatch}
            record={record}
            difficultyLabel={difficulty.label}
            newlyUnlockedBadge={match.newlyUnlockedBadge}
            onRematch={() => startFreshMatch()}
            onBackToPortal={() => onNavigate('/')}
          />
        ) : (
          /* Showdown Arena */
          <section
            aria-label="Interview Showdown Arena"
            className="tm-takeover-hero tm-interview-arena rounded-xl border border-[#FF7A00]/30 bg-gradient-to-b from-[#1F1E1E] to-[#191E27] p-4 shadow-xl sm:p-6"
          >
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              {/* Candidate Portrait: Officer Pip */}
              <div className="tm-panel order-2 flex flex-row items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#111318]/80 p-4 lg:order-1 lg:col-span-3 lg:flex-col lg:justify-center lg:text-center">
                <div className="tm-holo-frame shrink-0">
                  <img
                    src={officerPipImage}
                    alt="Officer Pip, CivicSense candidate"
                    width={935}
                    height={1024}
                    draggable={false}
                    className="tm-pip-portrait h-auto w-24 object-contain sm:w-28 lg:w-36"
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <span className="block text-sm font-bold text-[#EEF1F5]">Officer Pip</span>
                  <span className="block text-xs text-[#8AB4E1]">CivicSense Candidate</span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wider ${pipMood.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${pipMood.dotClass}`} aria-hidden="true" />
                    {pipMood.label}
                  </span>
                  <p className="text-[11px] leading-snug text-[#98A3B3]">{pipMood.statusText}</p>
                </div>
              </div>

              {/* Center Question, Countdown Timer & Answers */}
              <div className="order-1 space-y-4 lg:order-2 lg:col-span-6">
                {/* Rivet Question Speech Card */}
                <div className="tm-interview-question rounded-lg border border-[#FF7A00]/45 bg-[#FFF0E2] p-4 text-[#1F1E1E] shadow-md sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1E1E] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FF7A00]">
                      Rivet · BlockBeacon Interviewer
                    </span>

                    {/* Countdown Timer */}
                    <div
                      aria-live="off"
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-extrabold tabular-nums ${
                        match.phase === 'typing'
                          ? 'bg-[#1F1E1E]/10 text-[#1F1E1E]'
                          : timerUrgent
                            ? 'bg-red-600 text-white'
                            : 'bg-[#1F1E1E] text-[#FFF0E2]'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {match.phase === 'typing'
                        ? `${difficulty.seconds}s`
                        : match.phase === 'answering'
                          ? `${secondsLeft}s`
                          : 'Locked'}
                    </div>
                  </div>

                  <TypewriterText
                    key={`${match.roundIndex}-${currentQuestion.id}`}
                    text={currentQuestion.question}
                    onComplete={handleTypewriterComplete}
                    className="mt-3 min-h-[3.25rem] text-base font-bold leading-snug text-[#1F1E1E] sm:text-lg"
                  />

                  {/* Timer Progress Bar */}
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#1F1E1E]/15">
                    <div
                      style={{
                        width: `${match.phase === 'typing' ? 100 : timerPercent}%`,
                      }}
                      className={`h-full transition-[width] duration-100 ease-linear motion-reduce:transition-none ${
                        timerUrgent ? 'bg-red-600' : 'bg-[#FF7A00]'
                      }`}
                    />
                  </div>
                </div>

                {/* Reaction / Rivet One-Liner Banner */}
                {match.phase === 'feedback' && match.feedbackInfo && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`interview-combo-pop rounded-lg border px-4 py-3 text-sm ${
                      match.feedbackInfo.isCombo || match.feedbackInfo.usedCounter
                        ? 'border-[#FF7A00] bg-[#FF7A00]/20 text-[#FFF0E2]'
                        : match.feedbackInfo.timedOut || match.feedbackInfo.revealedKey === 'cringe'
                          ? 'border-red-500/50 bg-red-500/15 text-red-100'
                          : 'border-[#3E8E87]/50 bg-[#3E8E87]/15 text-[#D5EFEA]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                        {match.feedbackInfo.isCombo ? (
                          <Flame className="h-4 w-4 text-[#FF7A00]" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        )}
                        {match.feedbackInfo.pipReaction}
                      </span>

                      <button
                        type="button"
                        onClick={handleAdvanceRound}
                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/20 bg-[#111318]/75 px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#111318]"
                      >
                        {match.outcome ? 'See Result' : 'Next'}
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#EEF1F5]/95 sm:text-sm">
                      Rivet: &ldquo;{match.feedbackInfo.rivetLine}&rdquo;
                    </p>
                  </div>
                )}

                {/* Answer Cards */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[#98A3B3]">
                    <span>
                      {match.phase === 'typing'
                        ? 'Wait for Rivet to finish asking...'
                        : match.phase === 'answering'
                          ? 'Choose Pip’s response (keys 1–3):'
                          : 'Round complete'}
                    </span>
                    {counterUnlocked && match.phase === 'answering' && (
                      <span className="font-semibold text-[#FF7A00]">
                        Key 4: Super Move Ready!
                      </span>
                    )}
                  </div>

                  {currentQuestion.answers.map((answer, index) => {
                    const isSelected = match.selectedAnswerId === answer.id;
                    const revealedKey =
                      match.phase === 'feedback'
                        ? isSelected
                          ? match.revealedKey
                          : answer.type
                        : null;

                    return (
                      <AnswerCard
                        key={answer.id}
                        shortcutNumber={index + 1}
                        text={answer.text}
                        disabled={match.phase !== 'answering'}
                        isSelected={isSelected}
                        revealedKey={revealedKey}
                        onSelect={() => handleSelectAnswer(answer)}
                      />
                    );
                  })}

                  {showCounterCard && (
                    <AnswerCard
                      shortcutNumber={4}
                      text={currentQuestion.counterQuestion.text}
                      isCounter
                      disabled={match.phase !== 'answering'}
                      isSelected={match.selectedAnswerId === 'counter-question'}
                      revealedKey={
                        match.phase === 'feedback' && match.selectedAnswerId === 'counter-question'
                          ? 'counter'
                          : null
                      }
                      onSelect={handleSelectCounterQuestion}
                    />
                  )}
                </div>
              </div>

              {/* Interviewer Portrait: Rivet */}
              <div className="tm-panel order-3 flex flex-row items-center justify-between gap-4 rounded-lg border border-[#FF7A00]/25 bg-[#111318]/80 p-4 lg:col-span-3 lg:flex-col lg:justify-center lg:text-center">
                <div className="tm-holo-frame shrink-0">
                  <img
                    src={rivetInterviewerImage}
                    alt="Rivet, BlockBeacon interviewer"
                    width={728}
                    height={1024}
                    draggable={false}
                    className="tm-rivet-portrait h-auto w-24 object-contain sm:w-28 lg:w-36"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <span className="block text-sm font-bold text-[#FFF0E2]">Rivet</span>
                  <span className="block text-xs font-semibold text-[#FF7A00]">
                    BlockBeacon Lead
                  </span>
                  <p className="text-[11px] leading-snug text-[#98A3B3]">
                    Confident, corporate, and unconvinced until proven otherwise.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default InterviewShowdown;
