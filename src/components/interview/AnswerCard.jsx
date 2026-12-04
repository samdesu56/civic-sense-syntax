import { Flame, Shield, Sparkles, Zap } from 'lucide-react';

const REVEAL_META = {
  witty: {
    label: 'Witty · -25 Patience',
    badgeClass: 'border-[#3E8E87]/50 bg-[#3E8E87]/20 text-[#8DD1CA]',
    icon: Zap,
  },
  wittyCombo: {
    label: 'Witty Combo x3 · -50 Patience!',
    badgeClass: 'border-[#FF7A00]/60 bg-[#FF7A00]/20 text-[#FFF0E2]',
    icon: Flame,
  },
  safe: {
    label: 'Safe · -10 Patience',
    badgeClass: 'border-[#4E7DB1]/50 bg-[#4E7DB1]/20 text-[#A7C4E5]',
    icon: Shield,
  },
  cringe: {
    label: 'Cringe · -20 Confidence',
    badgeClass: 'border-red-500/50 bg-red-500/20 text-red-200',
    icon: Sparkles,
  },
  counter: {
    label: 'Counter-Question · -30 Patience!',
    badgeClass: 'border-[#FF7A00]/60 bg-[#FF7A00]/25 text-[#FFF0E2]',
    icon: Flame,
  },
};

function AnswerCard({
  shortcutNumber,
  text,
  isCounter = false,
  disabled = false,
  isSelected = false,
  revealedKey = null,
  onSelect,
}) {
  const reveal = revealedKey ? REVEAL_META[revealedKey] : null;
  const RevealIcon = reveal?.icon;

  let containerClass =
    'border-white/15 bg-[#191E27] text-[#EEF1F5] hover:border-[#FF7A00]/70 hover:bg-[#1F1E1E]';
  let keyBadgeClass = 'border-white/15 bg-[#111318] text-[#98A3B3]';

  if (isCounter) {
    containerClass =
      'border-[#FF7A00]/75 bg-gradient-to-r from-[#FF7A00]/20 via-[#1F1E1E] to-[#191E27] text-[#FFF0E2] hover:border-[#FF7A00] hover:from-[#FF7A00]/30';
    keyBadgeClass = 'border-[#FF7A00]/60 bg-[#FF7A00] text-[#1F1E1E] font-bold';
  }

  if (isSelected) {
    containerClass = isCounter
      ? 'border-[#FF7A00] bg-[#FF7A00]/25 text-[#FFF0E2] ring-1 ring-[#FF7A00]'
      : 'border-[#FF7A00] bg-[#1F1E1E] text-[#EEF1F5] ring-1 ring-[#FF7A00]';
    keyBadgeClass = 'border-[#FF7A00] bg-[#FF7A00] text-[#1F1E1E] font-bold';
  } else if (disabled) {
    containerClass = isCounter
      ? 'border-[#FF7A00]/35 bg-[#1F1E1E]/70 text-[#FFF0E2]/70'
      : 'border-white/10 bg-[#191E27]/65 text-[#98A3B3]';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={`tm-answer-card group flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border px-4 py-3.5 text-left transition-colors disabled:cursor-not-allowed ${containerClass}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs ${keyBadgeClass}`}
        >
          {shortcutNumber}
        </span>

        <div className="min-w-0">
          {isCounter && (
            <span className="mb-1 inline-flex items-center gap-1 rounded-sm bg-[#FF7A00]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FF7A00]">
              <Flame className="h-3 w-3" aria-hidden="true" />
              Super Move Unlocked · Counter-Question (-30 Patience)
            </span>
          )}
          <p className="text-sm font-medium leading-snug sm:text-base">{text}</p>
        </div>
      </div>

      {reveal && RevealIcon && (
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${reveal.badgeClass}`}
        >
          <RevealIcon className="h-3.5 w-3.5" aria-hidden="true" />
          {reveal.label}
        </span>
      )}
    </button>
  );
}

export default AnswerCard;
