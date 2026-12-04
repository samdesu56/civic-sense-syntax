import { useTimeMachine } from '../context/timeMachineShared';

function EraBanner() {
  const { era } = useTimeMachine();

  if (era === '1999') {
    return (
      <div className="tm-era-banner tm-banner-1999 border-b-2 border-[#404040] bg-[#000080] px-3 py-1.5 text-xs text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="tm-marquee-viewport min-w-0 flex-1 overflow-hidden">
            <p className="tm-marquee-track whitespace-nowrap font-bold tracking-wide text-[#FFFF66]">
              ★ WELCOME TO CIVICSENSE COMMUNITY ISSUE DESK (EST. 1999) ★ REPORT · TRACK · RESOLVE ★
              BEST VIEWED IN 800×600 ★
            </p>
          </div>
          <span className="tm-visitor-counter shrink-0 border-2 border-[#808080] bg-[#FFF6A9] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#800000]">
            You are visitor #000042
          </span>
        </div>
      </div>
    );
  }

  if (era === '2010') {
    return (
      <div className="tm-era-banner tm-banner-2010 px-3 py-1.5 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <span className="font-semibold text-white">
            CivicSense 2.0 · Glossy Public Infrastructure Portal
          </span>
          <span className="tm-web2-badge rounded-full border border-[#FFE0A3] bg-gradient-to-b from-[#FFA630] to-[#E65C00] px-3 py-0.5 text-[11px] font-extrabold text-white shadow">
            Web 2.0 Powered!
          </span>
        </div>
      </div>
    );
  }

  if (era === '2077') {
    return (
      <div className="tm-era-banner tm-banner-2077 border-b border-[#00F0FF]/40 bg-[#060914]/95 px-3 py-1.5 text-[11px] font-mono">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="text-[#00F0FF]">
            CITIZEN GRID v4.2 // NEURAL INFRASTRUCTURE DISPATCH ACTIVE
          </span>
          <span className="text-[#FF2A85]">SECTOR-07 // UPLINK STABLE</span>
        </div>
      </div>
    );
  }

  return null;
}

export default EraBanner;
