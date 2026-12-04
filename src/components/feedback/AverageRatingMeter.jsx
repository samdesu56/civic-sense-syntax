import { useId } from 'react';
import { Activity, ShieldCheck, Sparkles, TrendingDown } from 'lucide-react';
import { getBaselineMoodFromAverage } from '../../utils/feedbackLedger';

const THRESHOLD_ZONES = [
  {
    id: 'SAD',
    range: '< 3.0★',
    moodLabel: 'SAD',
    summary: 'Civic Apology Mode',
    activeClasses: 'border-sky-400/60 bg-sky-500/15 text-sky-200',
    dotClasses: 'bg-sky-400',
    Icon: TrendingDown,
  },
  {
    id: 'NEUTRAL',
    range: '3.0 – 3.99★',
    moodLabel: 'NEUTRAL / BORED',
    summary: 'Civic Monitor Mode',
    activeClasses: 'border-[#4E7DB1]/70 bg-[#4E7DB1]/20 text-[#C2DCF8]',
    dotClasses: 'bg-[#74A3D4]',
    Icon: Activity,
  },
  {
    id: 'HAPPY',
    range: '≥ 4.0★',
    moodLabel: 'HAPPY',
    summary: 'Ward Patrol Pride',
    activeClasses: 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200',
    dotClasses: 'bg-emerald-400',
    Icon: Sparkles,
  },
];

function PartialStar({ fillPercent, clipId }) {
  const clamped = Math.min(100, Math.max(0, fillPercent));

  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={`${(clamped / 100) * 24}`} height="24" />
        </clipPath>
      </defs>
      {/* Background outline star */}
      <path
        d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
        fill="#202936"
        stroke="#4B5568"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Proportional gold fill */}
      <path
        d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"
        fill="#F5B942"
        stroke="#FCD34D"
        strokeWidth="1"
        strokeLinejoin="round"
        clipPath={`url(#${clipId})`}
      />
    </svg>
  );
}

/**
 * Custom animated Average Rating Meter (pure CSS + SVG, zero charting libraries).
 * Displays the live score, fractional stars, segmented threshold bar, breakdown pills,
 * and active Officer Pippa mood sync zone.
 */
function AverageRatingMeter({ stats }) {
  const baseId = useId();
  const { average = 0, count = 0, breakdown = {} } = stats || {};
  const activeZone = getBaselineMoodFromAverage(average);
  const progressPercent = Math.min(100, Math.max(0, (average / 5) * 100));

  let barGradient = 'from-[#4E7DB1] via-[#5E97D1] to-[#74A3D4]';
  let barGlow = 'shadow-[0_0_16px_rgba(78,125,177,0.45)]';
  let scoreAccent = 'text-[#9EC4EE]';

  if (activeZone === 'HAPPY') {
    barGradient = 'from-[#2A7C75] via-[#3E8E87] to-[#34D399]';
    barGlow = 'shadow-[0_0_18px_rgba(52,211,153,0.45)]';
    scoreAccent = 'text-emerald-300';
  } else if (activeZone === 'SAD') {
    barGradient = 'from-[#3B82F6] via-[#60A5FA] to-[#FB7185]';
    barGlow = 'shadow-[0_0_18px_rgba(96,165,250,0.45)]';
    scoreAccent = 'text-sky-300';
  }

  return (
    <section
      aria-label="Citizen satisfaction average rating meter"
      className="rounded-xl border border-white/10 bg-[#191E27] p-5 shadow-lg sm:p-6"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Left: Numeric Score + Fractional Stars */}
        <div className="lg:col-span-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#3E8E87]/40 bg-[#3E8E87]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8DD1CA]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Live Pippa Mood Sync
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span
              data-testid="ledger-average-score"
              className={`text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl ${scoreAccent}`}
            >
              {average.toFixed(1)}
            </span>
            <span className="text-lg font-semibold text-[#98A3B3]">/ 5.0 ★</span>
          </div>

          <div
            className="mt-2.5 flex items-center gap-1"
            aria-label={`Average rating ${average.toFixed(1)} out of 5 stars`}
          >
            {[1, 2, 3, 4, 5].map((starIndex) => {
              const fillPercent = Math.min(100, Math.max(0, (average - (starIndex - 1)) * 100));
              return (
                <PartialStar
                  key={starIndex}
                  fillPercent={fillPercent}
                  clipId={`${baseId}-star-${starIndex}`}
                />
              );
            })}
          </div>

          <p className="mt-2 text-xs text-[#98A3B3]">
            Computed live across{' '}
            <span className="font-semibold text-[#EEF1F5]">{count}</span> verified citizen{' '}
            {count === 1 ? 'record' : 'records'}.
          </p>
        </div>

        {/* Right: Segmented Progress Bar + Threshold Markers + Rating Breakdown Pills */}
        <div className="space-y-5 lg:col-span-8">
          {/* Segmented Progress Bar with Threshold Markers at 3.0 (60%) and 4.0 (80%) */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#98A3B3]">
              <span>Civic Satisfaction Meter</span>
              <span className="font-semibold text-[#EEF1F5]">
                Officer Pippa Baseline:{' '}
                <span className={scoreAccent}>{activeZone}</span>
              </span>
            </div>

            <div className="relative pt-1 pb-5">
              {/* Base segmented track */}
              <div className="relative h-4 w-full overflow-hidden rounded-full border border-white/10 bg-[#111318]">
                {/* Animated fill */}
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ease-out ${barGradient} ${barGlow}`}
                  style={{ width: `${progressPercent}%` }}
                />

                {/* 5 Segment divider ticks */}
                {[20, 40, 60, 80].map((tick) => (
                  <span
                    key={tick}
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-y-0 w-px ${
                      tick === 60 || tick === 80 ? 'bg-white/40' : 'bg-white/15'
                    }`}
                    style={{ left: `${tick}%` }}
                  />
                ))}
              </div>

              {/* Threshold Marker Callouts */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-[60%] -translate-x-1/2 text-[10px] font-semibold text-[#98A3B3]"
              >
                3.0★
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-[80%] -translate-x-1/2 text-[10px] font-semibold text-emerald-300/90"
              >
                4.0★
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 text-[10px] font-medium text-[#6B7688]"
              >
                0.0
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 text-[10px] font-medium text-[#6B7688]"
              >
                5.0
              </div>
            </div>

            {/* Active Mood Threshold Pills */}
            <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {THRESHOLD_ZONES.map((zone) => {
                const isActive = activeZone === zone.id;
                const Icon = zone.Icon;

                return (
                  <div
                    key={zone.id}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-all duration-300 ${
                      isActive
                        ? `${zone.activeClasses} shadow-sm`
                        : 'border-white/10 bg-[#111318]/75 text-[#7D899B]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? `${zone.dotClasses} animate-pulse` : 'bg-white/20'
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-bold leading-tight">{zone.moodLabel}</p>
                        <p className="text-[10px] opacity-80">{zone.summary}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {zone.range}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rating Breakdown Pills (5★ down to 1★) */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#98A3B3]">
              Rating Breakdown
            </p>
            <div className="grid grid-cols-5 gap-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const starCount = breakdown[star] || 0;
                const pct = count > 0 ? Math.round((starCount / count) * 100) : 0;

                return (
                  <div
                    key={star}
                    className="rounded-lg border border-white/10 bg-[#111318] px-2.5 py-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-amber-300">{star}★</span>
                      <span className="font-mono font-bold text-[#EEF1F5]">{starCount}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#202936]">
                      <div
                        className="h-full rounded-full bg-amber-400/85 transition-all duration-500 ease-out"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AverageRatingMeter;
