import { useEffect, useRef, useState } from 'react';
import { ArrowRight, PlusCircle, ShieldCheck } from 'lucide-react';
import heroPhoto from '../assets/hero-infrastructure.jpg';
import { ISSUE_CATEGORIES } from '../data/civicData';

const DODGE_TRANSITION_GUARD_MS = 320;

const CANDIDATE_JUMPS = [
  { x: 165, y: -56 },
  { x: -120, y: -72 },
  { x: 215, y: 68 },
  { x: -75, y: 84 },
  { x: 120, y: -112 },
  { x: 260, y: 12 },
  { x: -145, y: 24 },
  { x: 40, y: 105 },
];

function clampOffset(value, min, max) {
  if (min > max) return 0;
  return Math.min(max, Math.max(min, value));
}

function computeSafeOffset(buttonEl, currentOffset) {
  if (!buttonEl) return currentOffset;

  const rect = buttonEl.getBoundingClientRect();
  const originLeft = rect.left - currentOffset.x;
  const originTop = rect.top - currentOffset.y;
  const width = rect.width;
  const height = rect.height;

  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  const viewportHeight = window.innerHeight;
  const horizontalMargin = 16;
  const topMargin = 80;
  const bottomMargin = 88;

  const minX = horizontalMargin - originLeft;
  const maxX = viewportWidth - horizontalMargin - width - originLeft;
  const minY = topMargin - originTop;
  const maxY = viewportHeight - bottomMargin - height - originTop;

  const clampedCandidates = CANDIDATE_JUMPS.map((jump) => ({
    x: clampOffset(jump.x, minX, maxX),
    y: clampOffset(jump.y, minY, maxY),
  }));

  const clearCandidates = clampedCandidates.filter((candidate) => {
    const dx = candidate.x - currentOffset.x;
    const dy = candidate.y - currentOffset.y;
    const distance = Math.hypot(dx, dy);
    const clearsFootprint = Math.abs(dx) > width * 0.7 || Math.abs(dy) > height * 1.15;
    return clearsFootprint && distance >= 90;
  });

  if (clearCandidates.length > 0) {
    return clearCandidates[Math.floor(Math.random() * clearCandidates.length)];
  }

  let farthestCandidate = { x: 0, y: 0 };
  let farthestDistance = -1;

  for (const candidate of clampedCandidates) {
    const distance = Math.hypot(candidate.x - currentOffset.x, candidate.y - currentOffset.y);
    if (distance > farthestDistance) {
      farthestDistance = distance;
      farthestCandidate = candidate;
    }
  }

  return farthestCandidate;
}

function Hero({
  onReportClick,
  runawayAttempts = 0,
  runawayCaught = false,
  onRunawayAttempt,
}) {
  const reportButtonRef = useRef(null);
  const lastDodgeAtRef = useRef(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      if (!reportButtonRef.current) return;
      const rect = reportButtonRef.current.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const viewportHeight = window.innerHeight;

      if (
        rect.left < 8 ||
        rect.right > viewportWidth - 8 ||
        rect.top < 64 ||
        rect.bottom > viewportHeight - 8
      ) {
        setOffset({ x: 0, y: 0 });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleReportPointerEnter = (event) => {
    if (runawayCaught) return;
    if (event.pointerType === 'touch') return;

    const now = Date.now();
    if (now - lastDodgeAtRef.current < DODGE_TRANSITION_GUARD_MS) {
      return;
    }
    lastDodgeAtRef.current = now;

    const nextAttempt = runawayAttempts + 1;
    if (nextAttempt <= 3) {
      const nextOffset = computeSafeOffset(reportButtonRef.current, offset);
      setOffset(nextOffset);
    }

    if (typeof onRunawayAttempt === 'function') {
      onRunawayAttempt(nextAttempt);
    }
  };

  return (
    <section
      id="overview"
      className="tm-takeover-hero border-b border-white/10 bg-[#111318] py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Column: Clear Public-Service Headline & Primary Actions */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-md border border-[#3E8E87]/40 bg-[#3E8E87]/15 px-3 py-1 text-xs font-semibold text-[#8DD1CA]">
            <ShieldCheck className="h-4 w-4 text-[#67B5AE]" aria-hidden="true" />
            Citizen Infrastructure Service
          </div>

          <h1
            id="main-heading"
            tabIndex={-1}
            className="mt-5 text-[clamp(2rem,1.4rem+2.1vw,3rem)] font-bold leading-[1.15] tracking-tight text-[#EEF1F5] [text-wrap:balance]"
          >
            Report Local Infrastructure Issues with Clarity and Accountability.
          </h1>

          <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#98A3B3] sm:text-lg [text-wrap:pretty]">
            CivicSense enables residents to log potholes, damaged streetlights, overflowing garbage
            bins, and water leakage with exact locations, descriptions, and optional photographs.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <span className="tm-takeover-report-btn inline-block">
              <button
                ref={reportButtonRef}
                type="button"
                onClick={onReportClick}
                onPointerEnter={handleReportPointerEnter}
                style={{
                  transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
                }}
                className="relative z-20 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-[#4E7DB1] px-5 py-2.5 text-sm font-semibold text-white transition-[transform,background-color] duration-300 ease-out hover:bg-[#5E8EC2] motion-reduce:transition-none sm:text-base"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Report an Issue
              </button>
            </span>

            <a
              href="#recent-reports"
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/15 bg-[#191E27] px-5 py-2.5 text-sm font-semibold text-[#EEF1F5] transition-colors hover:border-white/30 hover:bg-[#202936]"
            >
              View Reports
              <ArrowRight className="h-4 w-4 text-[#98A3B3]" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#98A3B3]">
              Supported Reporting Categories
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {ISSUE_CATEGORIES.map((category) => (
                <li
                  key={category.id}
                  className="rounded-md border border-white/10 bg-[#191E27] px-2.5 py-1 text-xs font-medium text-[#CBD3DF]"
                >
                  {category.title}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Authentic Indian Urban Infrastructure Photograph */}
        <div className="lg:col-span-6">
          <figure className="overflow-hidden rounded-md border border-white/10 bg-[#191E27]">
            <img
              src={heroPhoto}
              alt="Modern Indian urban concrete flyover and multi-lane arterial road with streetlamps under overcast daylight"
              fetchPriority="high"
              className="aspect-[16/10] w-full object-cover"
            />
            <figcaption className="border-t border-white/10 bg-[#191E27] px-4 py-2.5 text-xs text-[#98A3B3]">
              Urban arterial roads, street lighting, sanitation, and municipal water networks.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export default Hero;
