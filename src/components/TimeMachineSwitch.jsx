import { History } from 'lucide-react';
import { TIME_MACHINE_ERAS, useTimeMachine } from '../context/timeMachineShared';

function TimeMachineSwitch({ compact = false, className = '' }) {
  const { era, setEra } = useTimeMachine();

  return (
    <div
      role="group"
      aria-label="Time Machine Era Selector"
      className={`tm-switch inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#191E27] p-0.5 ${className}`}
    >
      <span
        className={`inline-flex items-center gap-1 px-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#98A3B3] ${
          compact ? 'hidden sm:inline-flex' : 'inline-flex'
        }`}
      >
        <History className="h-3.5 w-3.5 text-[#67B5AE]" aria-hidden="true" />
        <span className="hidden xl:inline">Era</span>
      </span>

      {TIME_MACHINE_ERAS.map((item) => {
        const isActive = era === item.id;
        return (
          <button
            key={item.id}
            type="button"
            title={item.title}
            aria-pressed={isActive}
            data-era-btn={item.id}
            onClick={() => setEra(item.id)}
            className={`min-h-7 cursor-pointer rounded px-2 py-1 font-mono text-[11px] font-bold tracking-tight transition-colors ${
              isActive
                ? 'bg-[#4E7DB1] text-white'
                : 'text-[#CBD3DF] hover:bg-[#202936] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export default TimeMachineSwitch;
