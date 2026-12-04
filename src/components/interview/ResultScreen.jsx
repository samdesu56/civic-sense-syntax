import { ArrowLeft, Award, Flame, RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import officerPipImage from '../../assets/officer-pip.png';
import rivetInterviewerImage from '../../assets/rivet-interviewer.png';
import { getMoodFromConfidence } from '../../utils/interviewMood';

function ResultScreen({
  outcome,
  pipConfidence,
  rivetPatience,
  roundsPlayed,
  bestComboInMatch,
  record,
  difficultyLabel,
  newlyUnlockedBadge,
  onRematch,
  onBackToPortal,
}) {
  const isWin = outcome === 'win';
  const pipMood = getMoodFromConfidence(pipConfidence);

  return (
    <section
      aria-labelledby="interview-result-heading"
      className="tm-panel interview-combo-pop rounded-xl border border-[#FF7A00]/35 bg-[#1F1E1E] p-6 shadow-2xl sm:p-8"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Visual Mascot Reaction Column */}
        <div className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-[#111318] p-6 lg:col-span-5">
          {isWin ? (
            <>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#3E8E87]/50 bg-[#3E8E87]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8DD1CA]">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                CivicSense Victory
              </div>
              <div className="tm-holo-frame mt-4">
                <img
                  src={officerPipImage}
                  alt="Officer Pip celebrating interview victory"
                  width={935}
                  height={1024}
                  draggable={false}
                  className="tm-pip-portrait h-auto w-40 object-contain sm:w-48"
                />
              </div>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#FF7A00]/60 bg-[#FF7A00]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FFF0E2]">
                <Award className="h-3.5 w-3.5 text-[#FF7A00]" aria-hidden="true" />
                EMPLOYEE OF THE MONTH
              </span>
            </>
          ) : (
            <>
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-red-200">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                Interview Ended
              </div>
              <div className="mt-4 grid w-full grid-cols-2 items-end gap-3">
                <div className="flex flex-col items-center">
                  <div className="tm-holo-frame">
                    <img
                      src={rivetInterviewerImage}
                      alt="Rivet looking smug after ending the interview"
                      width={728}
                      height={1024}
                      draggable={false}
                      className="tm-rivet-portrait h-auto w-28 object-contain sm:w-32"
                    />
                  </div>
                  <span className="mt-1.5 text-xs font-semibold text-[#FF7A00]">
                    Rivet · Smug
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="tm-holo-frame">
                    <img
                      src={officerPipImage}
                      alt="Officer Pip looking defeated"
                      width={935}
                      height={1024}
                      draggable={false}
                      className="tm-pip-portrait h-auto w-24 origin-bottom -rotate-6 object-contain opacity-80 sm:w-28"
                    />
                  </div>
                  <span className="mt-1.5 text-xs font-semibold text-[#98A3B3]">
                    Officer Pip · Defeated
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Summary & Actions Column */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#FF7A00]">
              BlockBeacon Review · {difficultyLabel} Mode
            </p>
            <h2
              id="interview-result-heading"
              className={`mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl ${
                isWin ? 'text-[#FFF0E2]' : 'text-[#EEF1F5]'
              }`}
            >
              {isWin ? "YOU'RE HIRED!" : "We'll get back to you..."}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#CBD3DF] sm:text-base">
              {isWin
                ? 'Rivet ran out of smug excuses! Officer Pip proved CivicSense turns real civic reports into structured, trackable action.'
                : 'Rivet shut the tablet before Officer Pip could recover her footing. Tighten those CivicSense pitches and run it back!'}
            </p>
          </div>

          {isWin && (
            <div className="flex items-start gap-3 rounded-lg border border-[#FF7A00]/50 bg-[#FF7A00]/12 px-4 py-3 text-sm text-[#FFF0E2]">
              <Award className="mt-0.5 h-5 w-5 shrink-0 text-[#FF7A00]" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  {newlyUnlockedBadge
                    ? 'Reward Unlocked: EMPLOYEE OF THE MONTH!'
                    : 'EMPLOYEE OF THE MONTH Active'}
                </p>
                <p className="mt-0.5 text-xs text-[#FFF0E2]/85">
                  Officer Pip’s Employee of the Month badge is now displayed on her widget across
                  CivicSense.
                </p>
              </div>
            </div>
          )}

          {/* Match Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-white/10 bg-[#111318] p-3">
              <span className="block text-[11px] uppercase tracking-wider text-[#98A3B3]">
                Rounds
              </span>
              <span className="mt-1 block font-mono text-lg font-bold tabular-nums text-[#EEF1F5]">
                {roundsPlayed}
              </span>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#111318] p-3">
              <span className="block text-[11px] uppercase tracking-wider text-[#98A3B3]">
                Pip Mood
              </span>
              <span className="mt-1 block text-xs font-bold text-[#8AB4E1]">{pipMood.label}</span>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#111318] p-3">
              <span className="block text-[11px] uppercase tracking-wider text-[#98A3B3]">
                Best Combo
              </span>
              <span className="mt-1 inline-flex items-center gap-1 font-mono text-lg font-bold tabular-nums text-[#FF7A00]">
                <Flame className="h-4 w-4" aria-hidden="true" />
                {bestComboInMatch}
              </span>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#111318] p-3">
              <span className="block text-[11px] uppercase tracking-wider text-[#98A3B3]">
                Rivet Patience
              </span>
              <span className="mt-1 block font-mono text-lg font-bold tabular-nums text-[#FFF0E2]">
                {rivetPatience}
              </span>
            </div>
          </div>

          {/* Persistent Career Record */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#111318]/85 px-4 py-3 text-xs text-[#CBD3DF]">
            <span className="font-semibold text-[#FFF0E2]">Saved Career Record</span>
            <div className="flex flex-wrap items-center gap-4 font-mono">
              <span>
                Wins: <strong className="text-[#8DD1CA]">{record.wins}</strong>
              </span>
              <span>
                Losses: <strong className="text-red-300">{record.losses}</strong>
              </span>
              <span>
                All-Time Best Combo:{' '}
                <strong className="text-[#FF7A00]">{record.bestWittyCombo}</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onRematch}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#1F1E1E] transition-colors hover:bg-[#ff8f26]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Rematch
            </button>

            <a
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onBackToPortal();
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#111318] px-5 py-2.5 text-sm font-semibold text-[#EEF1F5] transition-colors hover:border-white/30 hover:bg-[#191E27]"
            >
              <ArrowLeft className="h-4 w-4 text-[#8AB4E1]" aria-hidden="true" />
              Back to CivicSense
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ResultScreen;
