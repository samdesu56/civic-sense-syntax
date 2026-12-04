import { useState } from 'react';
import { Dices, Send, Sparkles, Star } from 'lucide-react';
import CitizenAvatar from './CitizenAvatar';
import { buildDiceBearAvatarUrl, ratingToRoman } from '../../utils/feedbackLedger';

const RANDOM_SEEDS = [
  'ward-hero',
  'pothole-scout',
  'streetlamp-vip',
  'metro-fox',
  'civic-owl',
  'lane-captain',
  'monsoon-watch',
  'ward-ninja',
  'green-corridor',
  'park-ranger',
];

const QUICK_PRESETS = [
  {
    label: '5★ Civic Praise (Boost ≥ 4.0★)',
    rating: 5,
    seed: 'ward-hero',
    comment: 'Reported a broken streetlight on MG Road and maintenance fixed it before sunset!',
  },
  {
    label: '1★ Tough Review (Test < 3.0★)',
    rating: 1,
    seed: 'grumpy-commuter',
    comment: 'My scooter met three potholes on the same block. Please patch Ward 4 urgently!',
  },
];

/**
 * Lightweight interactive "Submit Citizen Rating" mini-form inside the Ledger tab.
 * Lets visitors/judges append live ratings with custom DiceBear seeds and watch
 * the average rating meter and Officer Pippa's 3D mood shift in real time.
 */
function SubmitRatingForm({ onAddFeedback }) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [seed, setSeed] = useState('ward-hero');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  const displayedStars = hoverRating || rating;
  const previewAvatarUrl = buildDiceBearAvatarUrl(seed);

  const handleRandomizeSeed = () => {
    const candidates = RANDOM_SEEDS.filter((item) => item !== seed);
    const nextSeed = candidates[Math.floor(Math.random() * candidates.length)] || 'ward-hero';
    setSeed(nextSeed);
  };

  const applyPreset = (preset) => {
    setRating(preset.rating);
    setSeed(preset.seed);
    setComment(preset.comment);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      setError('Please enter a short citizen review before submitting.');
      return;
    }

    onAddFeedback({
      rating,
      comment: trimmedComment,
      seed: seed.trim() || 'citizen',
    });

    setComment('');
    setError('');
    handleRandomizeSeed();
    setJustSubmitted(true);
    window.setTimeout(() => setJustSubmitted(false), 2600);
  };

  return (
    <section
      aria-labelledby="submit-citizen-rating-heading"
      className="rounded-xl border border-white/10 bg-[#191E27] p-5 shadow-lg sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4E7DB1]/45 bg-[#202936] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9EC4EE]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Live Mood Simulator
          </span>
          <h2
            id="submit-citizen-rating-heading"
            className="mt-2 text-lg font-bold text-[#EEF1F5]"
          >
            Submit Citizen Rating
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#98A3B3]">
            Append a review to watch the average rating meter and Officer Pippa’s 3D mood shift
            live across thresholds.
          </p>
        </div>
      </div>

      {/* Quick Test Preset Chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset)}
            className="cursor-pointer rounded-md border border-white/10 bg-[#111318] px-2.5 py-1 text-[11px] font-medium text-[#CBD3DF] transition-colors hover:border-[#4E7DB1]/60 hover:text-white"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {/* 1-5 Star Selector */}
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#EEF1F5]">Your Rating</span>
            <span className="rounded bg-[#111318] px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
              {rating} / 5 ★ ({ratingToRoman(rating)})
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Select 1 to 5 stars"
            className="mt-2 flex items-center gap-1.5"
            onMouseLeave={() => setHoverRating(0)}
          >
            {[1, 2, 3, 4, 5].map((starValue) => {
              const isFilled = starValue <= displayedStars;
              return (
                <button
                  key={starValue}
                  type="button"
                  role="radio"
                  aria-checked={rating === starValue}
                  aria-label={`${starValue} ${starValue === 1 ? 'star' : 'stars'}`}
                  onClick={() => setRating(starValue)}
                  onMouseEnter={() => setHoverRating(starValue)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#111318] transition-transform hover:scale-105 hover:border-amber-400/50 focus-visible:outline-2 focus-visible:outline-[#74A3D4]"
                >
                  <Star
                    className={`h-5 w-5 transition-colors ${
                      isFilled ? 'fill-amber-400 text-amber-400' : 'text-[#4B5568]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Avatar Seed Generator */}
        <div>
          <label
            htmlFor="ledger-avatar-seed"
            className="block text-xs font-semibold text-[#EEF1F5]"
          >
            Citizen Handle & Avatar Seed
          </label>
          <div className="mt-1.5 flex items-center gap-2.5">
            <CitizenAvatar src={previewAvatarUrl} seed={seed} sizeClass="h-11 w-11" />
            <input
              id="ledger-avatar-seed"
              type="text"
              value={seed}
              maxLength={28}
              onChange={(event) => setSeed(event.target.value)}
              placeholder="e.g., ward-hero"
              className="min-h-10 min-w-0 flex-1 rounded-md border border-white/15 bg-[#111318] px-3 py-2 text-sm text-[#EEF1F5] placeholder:text-[#6B7688]"
            />
            <button
              type="button"
              onClick={handleRandomizeSeed}
              title="Generate random DiceBear avatar seed"
              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#202936] px-3 py-2 text-xs font-semibold text-[#EEF1F5] transition-colors hover:border-[#4E7DB1] hover:bg-[#273447]"
            >
              <Dices className="h-4 w-4 text-[#74A3D4]" aria-hidden="true" />
              <span className="hidden sm:inline">Seed</span>
            </button>
          </div>
        </div>

        {/* Citizen Comment Input */}
        <div>
          <label
            htmlFor="ledger-comment-input"
            className="block text-xs font-semibold text-[#EEF1F5]"
          >
            Citizen Feedback <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="ledger-comment-input"
            rows={3}
            maxLength={240}
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              if (error) setError('');
            }}
            placeholder="Share how CivicSense helped your ward..."
            className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111318] px-3 py-2.5 text-sm text-[#EEF1F5] placeholder:text-[#6B7688]"
          />
          {error && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#4E7DB1] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5E8EC2]"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Append to Feedback Ledger
        </button>

        {justSubmitted && (
          <p
            role="status"
            className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-center text-xs font-medium text-emerald-200"
          >
            Review appended in IST — Average Meter & Officer Pippa synced live!
          </p>
        )}
      </form>
    </section>
  );
}

export default SubmitRatingForm;
