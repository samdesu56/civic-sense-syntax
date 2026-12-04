import { useState } from 'react';
import { Clock, Code2, RotateCcw, Shield, Sparkles, Star } from 'lucide-react';
import CitizenAvatar from './CitizenAvatar';

/**
 * Renders a decoded Citizen Feedback Ledger entry with DiceBear avatar (+ SVG fallback),
 * numeric + Roman rating, IST timestamp, reversed-text restoration badge,
 * optional raw pipeline inspector, and a tailored Officer Pippa civic reaction badge.
 */
function FeedbackCard({ entry }) {
  const [showRaw, setShowRaw] = useState(false);

  return (
    <article className="rounded-xl border border-white/10 bg-[#191E27] p-4 shadow-md transition-colors hover:border-[#4E7DB1]/45 sm:p-5">
      <div className="flex items-start gap-3.5">
        <CitizenAvatar src={entry.avatarUrl} seed={entry.avatarSeed} sizeClass="h-12 w-12" />

        <div className="min-w-0 flex-1">
          {/* Header Row: Seed handle, Rating Stars, Roman / Live badge */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#EEF1F5]">
                @{entry.avatarSeed}
              </span>

              {entry.isLegacy ? (
                <span className="rounded-md border border-[#4E7DB1]/40 bg-[#202936] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#9EC4EE]">
                  Roman {entry.romanRating} → {entry.rating}★
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-200">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  Live Entry
                </span>
              )}

              {entry.wasReversed && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                  <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                  Reversed Text Fixed
                </span>
              )}
            </div>

            {/* 1-5 Star Rating Row */}
            <div
              className="flex items-center gap-0.5"
              aria-label={`Rated ${entry.rating} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= entry.rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-[#394254]'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
          </div>

          {/* Formatted IST Timestamp */}
          <div
            className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#98A3B3]"
            title={`Unix epoch: ${entry.unixTimestamp}`}
          >
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#67B5AE]" aria-hidden="true" />
              {entry.formattedIST}
            </span>

            {entry.isLegacy && (
              <button
                type="button"
                onClick={() => setShowRaw((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#74A3D4] transition-colors hover:text-[#B3D2F2]"
              >
                <Code2 className="h-3 w-3" aria-hidden="true" />
                {showRaw ? 'Hide raw record' : 'Inspect decoded record'}
              </button>
            )}
          </div>

          {/* Decoded Citizen Comment */}
          <p className="mt-3 text-sm leading-relaxed text-[#EEF1F5] sm:text-[15px]">
            “{entry.comment}”
          </p>

          {/* Optional Raw Decoder Audit Panel */}
          {showRaw && entry.rawEntry && (
            <div className="mt-3 rounded-lg border border-white/10 bg-[#111318] p-3 font-mono text-[11px] leading-relaxed text-[#98A3B3]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#74A3D4]">
                Raw Semicolon Record
              </p>
              <p className="mt-1 break-all text-[#CBD3DF]">{entry.rawEntry}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
                <span className="rounded bg-[#191E27] px-2 py-0.5 text-[#8DD1CA]">
                  Epoch: {entry.unixTimestamp}
                </span>
                {entry.avatarWasNormalized && (
                  <span className="rounded bg-[#191E27] px-2 py-0.5 text-emerald-300">
                    DiceBear /9nx/ → /9.x/
                  </span>
                )}
                {entry.wasReversed && (
                  <span className="rounded bg-[#191E27] px-2 py-0.5 text-amber-200">
                    Auto-reversed string
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Tailored Officer Pippa Reaction Badge */}
          <div className="mt-3.5 flex items-start gap-2 rounded-lg border border-[#3E8E87]/35 bg-[#122026]/80 px-3 py-2 text-xs text-[#BCEBE6]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#3E8E87]/60 bg-[#1D393C] text-[#6EE7B7]">
              <Shield className="h-3 w-3" aria-hidden="true" />
            </span>
            <p className="leading-snug">
              <span className="font-bold text-[#8BE4DB]">Officer Pippa: </span>
              {entry.pippaReaction}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default FeedbackCard;
