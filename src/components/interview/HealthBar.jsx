function HealthBar({
  label,
  roleLabel,
  value,
  max = 100,
  accent = 'blue',
  avatarSrc,
  avatarAlt,
  mood,
  hitEvent = null,
}) {
  const clamped = Math.max(0, Math.min(max, value));
  const percentage = Math.round((clamped / max) * 100);

  const isOrange = accent === 'orange';
  const fillClass = isOrange
    ? 'bg-[#FF7A00]'
    : clamped <= 30
      ? 'bg-red-500'
      : clamped <= 65
        ? 'bg-amber-400'
        : 'bg-[#4E7DB1]';

  const borderClass = isOrange ? 'border-[#FF7A00]/40' : 'border-[#4E7DB1]/40';
  const labelAccentClass = isOrange ? 'text-[#FF7A00]' : 'text-[#8AB4E1]';

  const animClass =
    hitEvent?.type === 'combo'
      ? 'interview-shake interview-flash-orange'
      : hitEvent?.type === 'patience-hit'
        ? 'interview-shake interview-flash-orange'
        : hitEvent?.type === 'confidence-hit'
          ? 'interview-shake interview-flash-red'
          : '';

  return (
    <div
      key={hitEvent ? `${label}-${hitEvent.id}` : `${label}-idle`}
      className={`tm-meter rounded-lg border bg-[#1F1E1E] p-3.5 transition-colors ${borderClass} ${animClass}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {avatarSrc && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-[#111318]">
              <img
                src={avatarSrc}
                alt={avatarAlt}
                className="h-9 w-9 object-contain"
                draggable={false}
              />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-bold text-[#EEF1F5]">{label}</span>
              {roleLabel && (
                <span className={`text-xs font-medium ${labelAccentClass}`}>{roleLabel}</span>
              )}
            </div>
            {mood && (
              <span
                className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider ${mood.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${mood.dotClass}`} aria-hidden="true" />
                MOOD: {mood.label}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span
            aria-label={`${label} ${clamped} of ${max}`}
            className="font-mono text-sm font-bold tabular-nums text-[#FFF0E2]"
          >
            {clamped} / {max}
          </span>
          {hitEvent?.deltaLabel && (
            <span
              className={`block font-mono text-[11px] font-bold ${
                isOrange ? 'text-[#FF7A00]' : 'text-red-300'
              }`}
            >
              {hitEvent.deltaLabel}
            </span>
          )}
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
        className="mt-3 h-3 w-full overflow-hidden rounded-full border border-white/10 bg-[#111318]"
      >
        <div
          style={{ width: `${percentage}%` }}
          className={`h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none ${fillClass}`}
        />
      </div>
    </div>
  );
}

export default HealthBar;
