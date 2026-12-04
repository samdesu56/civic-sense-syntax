import { ArrowLeft, BookOpenCheck, CheckCircle2, RotateCcw } from 'lucide-react';
import AverageRatingMeter from './AverageRatingMeter';
import FeedbackCard from './FeedbackCard';
import SubmitRatingForm from './SubmitRatingForm';

const PIPELINE_STEPS = [
  { label: 'Roman I–V → 1–5★', detail: 'Parsed programmatically' },
  { label: 'Unix → IST', detail: 'Asia/Kolkata · Newest First' },
  { label: 'Base64 → DiceBear', detail: '/9nx/ → /9.x/ + SVG fallback' },
  { label: 'Reversed Text Fix', detail: 'Auto-detected & flipped' },
];

/**
 * Dedicated Citizen Feedback Ledger tab view (Drop 5/8).
 */
function FeedbackLedgerPage({
  entries,
  stats,
  hasCustomEntries,
  onAddFeedback,
  onResetLedger,
  onNavigate,
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Top Breadcrumb + Reset Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#191E27] px-3 py-1.5 text-xs font-semibold text-[#CBD3DF] transition-colors hover:border-white/30 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Citizen Portal
        </button>

        {hasCustomEntries && (
          <button
            type="button"
            onClick={onResetLedger}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-md border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:border-amber-400/60 hover:bg-amber-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to 5 Legacy Records
          </button>
        )}
      </div>

      {/* Hero Header */}
      <div className="mt-6">
        <div className="inline-flex items-center gap-2 rounded-md border border-[#3E8E87]/40 bg-[#3E8E87]/15 px-3 py-1 text-xs font-semibold text-[#8DD1CA]">
          <BookOpenCheck className="h-4 w-4 text-[#67B5AE]" aria-hidden="true" />
          Drop 5/8 · Legacy Civic Feedback Decoder
        </div>

        <h1
          id="main-heading"
          tabIndex={-1}
          className="mt-3 text-2xl font-bold tracking-tight text-[#EEF1F5] sm:text-4xl"
        >
          Citizen Feedback Ledger
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#98A3B3] sm:text-base">
          Programmatically decoded legacy semicolon records normalized into IST timestamps, fixed
          DiceBear avatars, and restored reversed text — synced live with Officer Pippa’s 3D
          baseline mood.
        </p>

        {/* Decoder Pipeline Audit Strip */}
        <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {PIPELINE_STEPS.map((step) => (
            <li
              key={step.label}
              className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#191E27]/85 px-3 py-2.5"
            >
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#EEF1F5]">{step.label}</p>
                <p className="truncate text-[11px] text-[#98A3B3]">{step.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Custom Animated Average Rating Meter */}
      <div className="mt-6">
        <AverageRatingMeter stats={stats} />
      </div>

      {/* Main Content: Decoded Citizen Cards + Live Rating Simulator */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#EEF1F5] sm:text-lg">
              Decoded Citizen Entries ({entries.length})
            </h2>
            <span className="text-xs font-medium text-[#98A3B3]">Sorted newest first (IST)</span>
          </div>

          <div className="space-y-4">
            {entries.map((entry) => (
              <FeedbackCard key={entry.id} entry={entry} />
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <SubmitRatingForm onAddFeedback={onAddFeedback} />
        </div>
      </div>
    </div>
  );
}

export default FeedbackLedgerPage;
