import { useEffect, useRef, useState } from 'react';
import { MOOD_META, PIP_MOODS } from '../data/officerPipComments';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Dedicated CSS 3D Officer Pip bunny mascot avatar.
 * Uses perspective + transform-style: preserve-3d with multi-plane Z-depth layers
 * (pedestal, articulated bunny ears, uniform + clipboard + tapping foot / waving paw,
 * shaded 3D bunny head, mood-reactive face & pupil gaze, snout, police cap + shield badge,
 * and floating 3D mood emblems) that tilt smoothly in 3D space with cursor movement & hover.
 */
function OfficerPip3DAvatar({
  mood = PIP_MOODS.HAPPY,
  moodVersion = 0,
  annoyedLevel = 0,
  onClick,
}) {
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const isHoveredRef = useRef(false);
  const rafRef = useRef(null);
  const targetTiltRef = useRef({ rx: 0, ry: 0, ex: 0, ey: 0, lift: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, ex: 0, ey: 0, lift: 0 });

  const [isHovered, setIsHovered] = useState(false);

  const moodMeta = MOOD_META[mood] || MOOD_META[PIP_MOODS.HAPPY];
  const isEscalatedAnnoyed = mood === PIP_MOODS.ANNOYED && annoyedLevel >= 2;
  const isMaxAnnoyed = mood === PIP_MOODS.ANNOYED && annoyedLevel >= 3;

  // Smooth 60fps cursor tracking + hover 3D tilt using CSS custom properties (no React re-render loop)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const animate = () => {
      const curr = currentTiltRef.current;
      const target = targetTiltRef.current;

      curr.rx += (target.rx - curr.rx) * 0.14;
      curr.ry += (target.ry - curr.ry) * 0.14;
      curr.ex += (target.ex - curr.ex) * 0.18;
      curr.ey += (target.ey - curr.ey) * 0.18;
      curr.lift += (target.lift - curr.lift) * 0.16;

      const node = tiltRef.current;
      if (node) {
        node.style.setProperty('--pip-rx', `${curr.rx.toFixed(2)}deg`);
        node.style.setProperty('--pip-ry', `${curr.ry.toFixed(2)}deg`);
        node.style.setProperty('--pip-eye-x', `${curr.ex.toFixed(2)}px`);
        node.style.setProperty('--pip-eye-y', `${curr.ey.toFixed(2)}px`);
        node.style.setProperty('--pip-lift', `${curr.lift.toFixed(2)}px`);
      }

      const settled =
        Math.abs(target.rx - curr.rx) < 0.05 &&
        Math.abs(target.ry - curr.ry) < 0.05 &&
        Math.abs(target.ex - curr.ex) < 0.04 &&
        Math.abs(target.ey - curr.ey) < 0.04 &&
        Math.abs(target.lift - curr.lift) < 0.05;

      if (!settled) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    };

    const scheduleFrame = () => {
      if (!rafRef.current) {
        rafRef.current = window.requestAnimationFrame(animate);
      }
    };

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;

      if (isHoveredRef.current) {
        const nx = clamp(dx / Math.max(rect.width * 0.5, 40), -1, 1);
        const ny = clamp(dy / Math.max(rect.height * 0.5, 40), -1, 1);
        targetTiltRef.current = {
          rx: -ny * 18,
          ry: nx * 22,
          ex: nx * 2.6,
          ey: ny * 2.0,
          lift: 8,
        };
      } else {
        const nx = clamp(dx / Math.max(window.innerWidth * 0.55, 320), -1, 1);
        const ny = clamp(dy / Math.max(window.innerHeight * 0.55, 320), -1, 1);
        targetTiltRef.current = {
          rx: -ny * 10,
          ry: nx * 14,
          ex: nx * 2.2,
          ey: ny * 1.6,
          lift: 0,
        };
      }

      scheduleFrame();
    };

    const handlePointerLeaveWindow = () => {
      if (isHoveredRef.current) return;
      targetTiltRef.current = { rx: 0, ry: 0, ex: 0, ey: 0, lift: 0 };
      scheduleFrame();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    setIsHovered(false);
    targetTiltRef.current = { rx: 0, ry: 0, ex: 0, ey: 0, lift: 0 };
  };

  // Mood-specific 3D transition class (re-triggered via key on moodVersion change)
  let transitionClass = 'pip-3d-enter-happy';
  if (mood === PIP_MOODS.NEUTRAL) {
    transitionClass = 'pip-3d-enter-neutral';
  } else if (mood === PIP_MOODS.BORED) {
    transitionClass = 'pip-3d-enter-bored';
  } else if (mood === PIP_MOODS.MISSED_YOU) {
    transitionClass = 'pip-3d-enter-missed';
  } else if (mood === PIP_MOODS.SAD) {
    transitionClass = 'pip-3d-enter-sad';
  } else if (mood === PIP_MOODS.ANNOYED) {
    transitionClass = isEscalatedAnnoyed
      ? 'pip-3d-enter-annoyed-escalated'
      : 'pip-3d-enter-annoyed';
  }

  // Mood-specific continuous idle motion class
  let idleClass = 'pip-3d-idle-happy';
  if (mood === PIP_MOODS.NEUTRAL) {
    idleClass = 'pip-3d-idle-neutral';
  } else if (mood === PIP_MOODS.BORED) {
    idleClass = 'pip-3d-idle-bored';
  } else if (mood === PIP_MOODS.MISSED_YOU) {
    idleClass = 'pip-3d-idle-missed';
  } else if (mood === PIP_MOODS.SAD) {
    idleClass = 'pip-3d-idle-sad';
  } else if (mood === PIP_MOODS.ANNOYED) {
    idleClass = isEscalatedAnnoyed ? 'pip-3d-idle-annoyed-max' : 'pip-3d-idle-annoyed';
  }

  // Mood-specific static posture tilt layered beneath cursor tilt
  let moodPostureTransform = 'rotateX(0deg) rotateY(0deg) rotateZ(0deg)';
  if (mood === PIP_MOODS.NEUTRAL) {
    moodPostureTransform = 'rotateX(2deg) rotateY(0deg) rotateZ(0deg)';
  } else if (mood === PIP_MOODS.BORED) {
    moodPostureTransform = 'rotateX(11deg) rotateY(-8deg) rotateZ(-6deg) translateY(3px)';
  } else if (mood === PIP_MOODS.SAD) {
    moodPostureTransform = 'rotateX(14deg) rotateY(4deg) rotateZ(5deg) translateY(4px)';
  } else if (mood === PIP_MOODS.ANNOYED) {
    moodPostureTransform = isMaxAnnoyed
      ? 'rotateX(-10deg) rotateY(4deg) rotateZ(-4deg) scale3d(1.04, 1.04, 1.04)'
      : isEscalatedAnnoyed
        ? 'rotateX(-7deg) rotateY(3deg) rotateZ(-2deg) scale3d(1.02, 1.02, 1.02)'
        : 'rotateX(-4deg) rotateY(0deg) rotateZ(0deg)';
  } else if (mood === PIP_MOODS.MISSED_YOU) {
    moodPostureTransform = 'rotateX(-4deg) rotateY(0deg) rotateZ(2deg) translateY(-2px)';
  }

  // Articulated bunny ear angles by mood
  let leftEarTransform = 'translate3d(0, 0, -10px) rotateZ(-14deg) rotateX(6deg)';
  let rightEarTransform = 'translate3d(0, 0, -10px) rotateZ(14deg) rotateX(6deg)';
  if (mood === PIP_MOODS.NEUTRAL) {
    leftEarTransform = 'translate3d(0, 1px, -10px) rotateZ(-19deg) rotateX(8deg)';
    rightEarTransform = 'translate3d(0, 1px, -10px) rotateZ(19deg) rotateX(8deg)';
  } else if (mood === PIP_MOODS.BORED) {
    leftEarTransform = 'translate3d(-3px, 10px, -10px) rotateZ(-54deg) rotateX(18deg)';
    rightEarTransform = 'translate3d(3px, 12px, -10px) rotateZ(58deg) rotateX(18deg)';
  } else if (mood === PIP_MOODS.SAD) {
    leftEarTransform = 'translate3d(-4px, 13px, -10px) rotateZ(-62deg) rotateX(22deg)';
    rightEarTransform = 'translate3d(4px, 13px, -10px) rotateZ(62deg) rotateX(22deg)';
  } else if (mood === PIP_MOODS.MISSED_YOU) {
    leftEarTransform = 'translate3d(0, -3px, -8px) rotateZ(-7deg) rotateX(-6deg)';
    rightEarTransform = 'translate3d(0, -3px, -8px) rotateZ(7deg) rotateX(-6deg)';
  } else if (mood === PIP_MOODS.ANNOYED) {
    leftEarTransform = isEscalatedAnnoyed
      ? 'translate3d(-4px, 7px, -14px) rotateZ(-50deg) rotateX(-24deg)'
      : 'translate3d(-2px, 4px, -12px) rotateZ(-34deg) rotateX(-14deg)';
    rightEarTransform = isEscalatedAnnoyed
      ? 'translate3d(4px, 7px, -14px) rotateZ(50deg) rotateX(-24deg)'
      : 'translate3d(2px, 4px, -12px) rotateZ(34deg) rotateX(-14deg)';
  }

  return (
    <button
      ref={stageRef}
      type="button"
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-label={`Officer Pip is currently ${moodMeta.label}. Click to interact with Officer Pip.`}
      className="pip-3d-stage pointer-events-auto relative flex h-[116px] w-[108px] cursor-pointer items-center justify-center rounded-2xl bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#74A3D4] sm:h-[132px] sm:w-[122px]"
      style={{ perspective: '820px' }}
    >
      {/* Interactive cursor-tilting 3D container */}
      <div
        ref={tiltRef}
        className="pip-3d-tilt relative h-full w-full"
        style={{
          transformStyle: 'preserve-3d',
          transform:
            'rotateX(var(--pip-rx, 0deg)) rotateY(var(--pip-ry, 0deg)) translateZ(var(--pip-lift, 0px))',
        }}
      >
        {/* Mood transition animation layer (remounts on moodVersion change to fire exact 3D transition) */}
        <div
          key={`${mood}-${moodVersion}`}
          className={`relative h-full w-full ${transitionClass}`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Continuous GPU idle loop layer */}
          <div
            className={`relative h-full w-full ${idleClass}`}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Mood posture layer */}
            <div
              className="relative h-full w-full transition-transform duration-500 ease-out"
              style={{
                transformStyle: 'preserve-3d',
                transform: moodPostureTransform,
              }}
            >
              {/* LAYER Z = -24px: 3D Holographic Civic Pedestal & Mood Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto h-9 w-20 rounded-full transition-all duration-500 sm:w-24"
                style={{
                  transform: 'translateZ(-24px) rotateX(70deg)',
                  background: `radial-gradient(circle, ${moodMeta.glowRgba} 0%, rgba(17,19,24,0.08) 72%)`,
                  boxShadow: `0 0 ${isHovered ? '24px' : '16px'} ${moodMeta.glowRgba}, inset 0 0 0 1.5px ${moodMeta.accentHex}88`,
                }}
              />

              {/* LAYER Z = -10px: Articulated 3D Left & Right Bunny Ears */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex justify-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Left Ear */}
                <div
                  className="relative -mr-1.5 h-12 w-5 origin-bottom transition-transform duration-500 ease-out sm:h-14 sm:w-6"
                  style={{
                    transform: leftEarTransform,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <div
                    className={`relative h-full w-full origin-bottom rounded-t-full border border-white/15 shadow-md ${
                      mood === PIP_MOODS.HAPPY
                        ? 'pip-ear-twitch-left'
                        : mood === PIP_MOODS.MISSED_YOU
                          ? 'pip-ear-flutter-left'
                          : ''
                    }`}
                    style={{
                      background:
                        'linear-gradient(155deg, #6E7582 0%, #9FA5B0 48%, #777D8A 100%)',
                    }}
                  >
                    <div
                      className="absolute inset-x-1 bottom-1 top-2.5 rounded-t-full"
                      style={{
                        background:
                          'linear-gradient(180deg, #F4B0B2 0%, #DF8B90 75%, #C9767D 100%)',
                        boxShadow: 'inset 1px 2px 4px rgba(105, 42, 52, 0.35)',
                      }}
                    />
                  </div>
                </div>

                {/* Right Ear */}
                <div
                  className="relative -ml-1.5 h-12 w-5 origin-bottom transition-transform duration-500 ease-out sm:h-14 sm:w-6"
                  style={{
                    transform: rightEarTransform,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <div
                    className={`relative h-full w-full origin-bottom rounded-t-full border border-white/15 shadow-md ${
                      mood === PIP_MOODS.HAPPY
                        ? 'pip-ear-twitch-right'
                        : mood === PIP_MOODS.MISSED_YOU
                          ? 'pip-ear-flutter-right'
                          : ''
                    }`}
                    style={{
                      background:
                        'linear-gradient(205deg, #6E7582 0%, #A9AFB9 48%, #777D8A 100%)',
                    }}
                  >
                    <div
                      className="absolute inset-x-1 bottom-1 top-2.5 rounded-t-full"
                      style={{
                        background:
                          'linear-gradient(180deg, #F4B0B2 0%, #DF8B90 75%, #C9767D 100%)',
                        boxShadow: 'inset -1px 2px 4px rgba(105, 42, 52, 0.35)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* LAYER Z = 0px: 3D Officer Uniform Torso, Clipboard & Attention-Grabbing Foot/Paw */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center"
                style={{ transform: 'translateZ(0px)', transformStyle: 'preserve-3d' }}
              >
              <div
                className="relative h-9 w-16 rounded-t-[18px] rounded-b-xl border border-white/15 shadow-lg sm:h-10 sm:w-[74px]"
                style={{
                  background:
                    'linear-gradient(160deg, #2F4368 0%, #202E4A 58%, #162035 100%)',
                  boxShadow:
                    'inset 0 2px 4px rgba(255,255,255,0.16), 0 8px 14px rgba(0,0,0,0.45)',
                }}
              >
                {/* Crisp white undershirt V-neck */}
                <div
                  className="absolute left-1/2 top-0 h-3 w-4 -translate-x-1/2 rounded-b-full bg-[#DCE4F0]"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                />
                {/* Teal uniform sleeve accent stripe */}
                <div className="absolute left-0 top-3.5 h-1.5 w-3 rounded-r bg-[#3E8E87]" />
                {/* Officer PIP gold chest plate */}
                <div className="absolute left-2.5 top-3.5 h-1.5 w-4 rounded-[2px] bg-gradient-to-r from-[#F3D78D] to-[#C89D45] shadow-xs" />
                {/* Mini golden shield on right chest */}
                <div className="absolute right-2.5 top-3 h-2.5 w-2.5 rounded-b-full rounded-t-xs bg-gradient-to-b from-[#F4D993] to-[#C3943A]" />

                {/* Miniature 3D Clipboard held on right side */}
                <div
                  className="absolute -right-2.5 top-0.5 h-7 w-5 rounded-[4px] border border-[#6E5C4E] bg-[#4A3D34] p-[2px] shadow-md"
                  style={{ transform: 'translateZ(9px) rotateZ(9deg)' }}
                >
                  <div className="mx-auto -mt-1 mb-0.5 h-1 w-2.5 rounded-xs bg-[#A7988A]" />
                  <div className="h-full w-full rounded-[2px] bg-[#ECE6DE] p-[2px]">
                    <div className="h-1 w-2 rounded-xs bg-[#3E8E87]" />
                    <div className="mt-0.5 h-[1.5px] w-3 bg-[#8B93A1]" />
                    <div className="mt-0.5 h-[1.5px] w-2.5 bg-[#8B93A1]" />
                  </div>
                </div>

                {/* BORED Attention-Grabbing Action: 3D Waving Paw + Impatient Tapping Foot */}
                {mood === PIP_MOODS.BORED && (
                  <>
                    <div
                      className="pip-bored-wave absolute -left-3 -top-2 flex h-5 w-4 origin-bottom items-center justify-center rounded-full border border-white/20 shadow-md"
                      style={{
                        transform: 'translateZ(14px)',
                        background:
                          'radial-gradient(circle at 35% 30%, #D8D4D0 0%, #9A9FA8 75%)',
                      }}
                    >
                      <span className="h-2 w-2 rounded-full bg-[#F2B5B8]/80" />
                    </div>
                    <div
                      className="pip-bored-foot-tap absolute -bottom-1.5 left-1.5 h-2.5 w-5 rounded-full border border-white/15 shadow-md"
                      style={{
                        transform: 'translateZ(12px)',
                        background:
                          'linear-gradient(180deg, #B5BAC3 0%, #7C828E 100%)',
                      }}
                    />
                  </>
                )}
              </div>
            </div>

            {/* LAYER Z = 10px: 3D Sculpted Bunny Head */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[30px] mx-auto h-[54px] w-[60px] rounded-[48%_48%_46%_46%] border border-white/15 sm:top-[35px] sm:h-[60px] sm:w-[66px]"
              style={{
                transform: 'translateZ(10px)',
                transformStyle: 'preserve-3d',
                background:
                  'radial-gradient(circle at 36% 28%, #D3D6DD 0%, #A9AFB9 46%, #7F8694 84%, #676D7A 100%)',
                boxShadow:
                  'inset 0 3px 6px rgba(255,255,255,0.38), inset 0 -6px 10px rgba(25,30,39,0.45), 0 8px 18px rgba(0,0,0,0.4)',
              }}
            >
              {/* Soft Bunny Cheeks Flare */}
              <div
                className="absolute -left-1 bottom-2 h-5 w-4 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 35% 35%, #E7E1DB 0%, #A6ACB6 80%)',
                }}
              />
              <div
                className="absolute -right-1 bottom-2 h-5 w-4 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle at 65% 35%, #E7E1DB 0%, #A6ACB6 80%)',
                }}
              />

              {/* Subtle Anger Heat Flush when Annoyed Escalates */}
              {isEscalatedAnnoyed && (
                <div
                  className="absolute inset-0 rounded-[48%_48%_46%_46%] transition-opacity duration-300"
                  style={{
                    background: isMaxAnnoyed
                      ? 'radial-gradient(circle at 50% 35%, rgba(239, 68, 68, 0.36) 0%, rgba(239, 68, 68, 0.08) 70%)'
                      : 'radial-gradient(circle at 50% 35%, rgba(249, 115, 22, 0.24) 0%, rgba(239, 68, 68, 0.05) 70%)',
                  }}
                />
              )}

              {/* LAYER Z = 18px: Expressive Mood Face SVG (Eyes, Eyelids, Brows, Blush, Mouth) */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ transform: 'translateZ(8px)' }}
              >
                <svg
                  viewBox="0 0 80 70"
                  className="h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="pipVioletIris" cx="42%" cy="38%" r="60%">
                      <stop offset="0%" stopColor="#9E6CE0" />
                      <stop offset="55%" stopColor="#5D338C" />
                      <stop offset="100%" stopColor="#2A1447" />
                    </radialGradient>
                    <radialGradient id="pipBlush" cx="50%" cy="50%" r="50%">
                      <stop
                        offset="0%"
                        stopColor={
                          mood === PIP_MOODS.ANNOYED
                            ? '#FB7185'
                            : mood === PIP_MOODS.MISSED_YOU
                              ? '#F472B6'
                              : '#F5A3B2'
                        }
                        stopOpacity={
                          mood === PIP_MOODS.MISSED_YOU
                            ? '0.72'
                            : mood === PIP_MOODS.ANNOYED
                              ? '0.55'
                              : '0.4'
                        }
                      />
                      <stop offset="100%" stopColor="#F5A3B2" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Rosy Cheeks */}
                  <ellipse cx="17" cy="43" rx="8.5" ry="5" fill="url(#pipBlush)" />
                  <ellipse cx="63" cy="43" rx="8.5" ry="5" fill="url(#pipBlush)" />

                  {/* === EYES === */}
                  {/* Left Eye White */}
                  <ellipse
                    cx="26"
                    cy="32"
                    rx={mood === PIP_MOODS.MISSED_YOU ? 10.5 : 9.2}
                    ry={
                      mood === PIP_MOODS.MISSED_YOU
                        ? 11.2
                        : mood === PIP_MOODS.ANNOYED
                          ? 8.2
                          : 9.8
                    }
                    fill="#FCFDFE"
                    stroke="#231B2E"
                    strokeWidth="1.6"
                  />
                  {/* Right Eye White */}
                  <ellipse
                    cx="54"
                    cy="32"
                    rx={mood === PIP_MOODS.MISSED_YOU ? 10.5 : 9.2}
                    ry={
                      mood === PIP_MOODS.MISSED_YOU
                        ? 11.2
                        : mood === PIP_MOODS.ANNOYED
                          ? 8.2
                          : 9.8
                    }
                    fill="#FCFDFE"
                    stroke="#231B2E"
                    strokeWidth="1.6"
                  />

                  {/* Moving Violet Irises + Pupils (driven by cursor CSS vars) */}
                  <g
                    style={{
                      transform:
                        mood === PIP_MOODS.BORED
                          ? 'translate(2.4px, -1px)'
                          : 'translate(var(--pip-eye-x, 0px), var(--pip-eye-y, 0px))',
                    }}
                  >
                    {/* Left Iris */}
                    <circle
                      cx="26.5"
                      cy="32.5"
                      r={
                        mood === PIP_MOODS.MISSED_YOU
                          ? 7.2
                          : mood === PIP_MOODS.ANNOYED
                            ? 5.6
                            : 6.2
                      }
                      fill="url(#pipVioletIris)"
                    />
                    <circle
                      cx="26.5"
                      cy="32.5"
                      r={mood === PIP_MOODS.ANNOYED ? 3.0 : 3.5}
                      fill="#181024"
                    />
                    <circle cx="24" cy="29.5" r="2.2" fill="#FFFFFF" />
                    <circle cx="29" cy="34.5" r="1.0" fill="#FFFFFF" opacity="0.85" />
                    {mood === PIP_MOODS.MISSED_YOU && (
                      <path
                        d="M23 36 L24 34 L25 36 L27 37 L25 38 L24 40 L23 38 L21 37 Z"
                        fill="#FFF7D6"
                      />
                    )}

                    {/* Right Iris */}
                    <circle
                      cx="53.5"
                      cy="32.5"
                      r={
                        mood === PIP_MOODS.MISSED_YOU
                          ? 7.2
                          : mood === PIP_MOODS.ANNOYED
                            ? 5.6
                            : 6.2
                      }
                      fill="url(#pipVioletIris)"
                    />
                    <circle
                      cx="53.5"
                      cy="32.5"
                      r={mood === PIP_MOODS.ANNOYED ? 3.0 : 3.5}
                      fill="#181024"
                    />
                    <circle cx="51" cy="29.5" r="2.2" fill="#FFFFFF" />
                    <circle cx="56" cy="34.5" r="1.0" fill="#FFFFFF" opacity="0.85" />
                    {mood === PIP_MOODS.MISSED_YOU && (
                      <path
                        d="M50 36 L51 34 L52 36 L54 37 L52 38 L51 40 L50 38 L48 37 Z"
                        fill="#FFF7D6"
                      />
                    )}
                  </g>

                  {/* BORED Heavy Half-Closed Droopy Eyelids */}
                  {mood === PIP_MOODS.NEUTRAL && (
                    <path
                      d="M32 50.5 Q40 53.5 48 50.5"
                      fill="none"
                      stroke="#3B3540"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.SAD && (
                    <path
                      d="M31 55.5 Q40 48.5 49 55.5"
                      fill="none"
                      stroke="#3A2838"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.BORED && (
                    <>
                      <path
                        d="M15.5 22 H36.5 V32.5 Q26 35 15.5 32.5 Z"
                        fill="#9EA4B0"
                        stroke="#2A2E3B"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M43.5 22 H64.5 V32.5 Q54 35 43.5 32.5 Z"
                        fill="#9EA4B0"
                        stroke="#2A2E3B"
                        strokeWidth="1.5"
                      />
                    </>
                  )}

                  {/* ANNOYED Sharp Slanted Upper Eyelids */}
                  {mood === PIP_MOODS.ANNOYED && (
                    <>
                      <path
                        d={
                          isEscalatedAnnoyed
                            ? 'M15 21 L37 28 L37 31 L15 25 Z'
                            : 'M15 22 L37 26.5 L37 29 L15 25 Z'
                        }
                        fill="#8E94A2"
                        stroke="#231B2E"
                        strokeWidth="1.4"
                      />
                      <path
                        d={
                          isEscalatedAnnoyed
                            ? 'M65 21 L43 28 L43 31 L65 25 Z'
                            : 'M65 22 L43 26.5 L43 29 L65 25 Z'
                        }
                        fill="#8E94A2"
                        stroke="#231B2E"
                        strokeWidth="1.4"
                      />
                    </>
                  )}

                  {/* MISSED YOU / SAD Glistening Tear Rim */}
                  {(mood === PIP_MOODS.MISSED_YOU || mood === PIP_MOODS.SAD) && (
                    <>
                      <path
                        d="M18 39 Q26 43 34 39"
                        fill="none"
                        stroke="#7DD3FC"
                        strokeWidth={mood === PIP_MOODS.SAD ? '2.6' : '2.2'}
                        strokeLinecap="round"
                        opacity="0.92"
                      />
                      <path
                        d="M46 39 Q54 43 62 39"
                        fill="none"
                        stroke="#7DD3FC"
                        strokeWidth={mood === PIP_MOODS.SAD ? '2.6' : '2.2'}
                        strokeLinecap="round"
                        opacity="0.92"
                      />
                    </>
                  )}

                  {/* SAD Teardrop Beads */}
                  {mood === PIP_MOODS.SAD && (
                    <>
                      <path
                        d="M19 42 C17 45 17 48 19.5 48 C22 48 22 45 19 42 Z"
                        fill="#60A5FA"
                      />
                      <path
                        d="M61 42 C58 45 58 48 60.5 48 C63 48 63 45 61 42 Z"
                        fill="#60A5FA"
                      />
                    </>
                  )}

                  {/* === EYEBROWS === */}
                  {mood === PIP_MOODS.HAPPY && (
                    <>
                      <path
                        d="M17 20 Q26 15.5 34 19"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M46 19 Q54 15.5 63 20"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {mood === PIP_MOODS.NEUTRAL && (
                    <>
                      <path
                        d="M17 20.5 Q26 18.5 34.5 20"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M45.5 20 Q54 18.5 63 20.5"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {mood === PIP_MOODS.SAD && (
                    <>
                      <path
                        d="M16 24 Q25 19.5 35 17"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M45 17 Q55 19.5 64 24"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {mood === PIP_MOODS.NEUTRAL && (
                    <path
                      d="M32 50.5 Q40 53.5 48 50.5"
                      fill="none"
                      stroke="#3B3540"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.SAD && (
                    <path
                      d="M31 55.5 Q40 48.5 49 55.5"
                      fill="none"
                      stroke="#3A2838"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.BORED && (
                    <>
                      <path
                        d="M17 21 L35 22.5"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M45 22.5 L63 21"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {mood === PIP_MOODS.MISSED_YOU && (
                    <>
                      <path
                        d="M17 21 Q25 14 35 17"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <path
                        d="M45 17 Q55 14 63 21"
                        fill="none"
                        stroke="#494F5E"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {mood === PIP_MOODS.ANNOYED && (
                    <>
                      <path
                        d={isEscalatedAnnoyed ? 'M16 17 L36 26.5' : 'M17 18.5 L36 25'}
                        fill="none"
                        stroke="#2B1C24"
                        strokeWidth={isEscalatedAnnoyed ? '3.1' : '2.7'}
                        strokeLinecap="round"
                      />
                      <path
                        d={isEscalatedAnnoyed ? 'M64 17 L44 26.5' : 'M63 18.5 L44 25'}
                        fill="none"
                        stroke="#2B1C24"
                        strokeWidth={isEscalatedAnnoyed ? '3.1' : '2.7'}
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {/* === MOUTH === */}
                  {mood === PIP_MOODS.HAPPY && (
                    <g>
                      <path
                        d="M29 48 Q40 59 51 48 Q40 50 29 48 Z"
                        fill="#7A2E3F"
                        stroke="#3B1D26"
                        strokeWidth="1.3"
                        strokeLinejoin="round"
                      />
                      <path d="M35 53 Q40 57 45 53 Q40 52 35 53 Z" fill="#F08A9B" />
                      <rect x="37.2" y="48.5" width="2.4" height="2.4" rx="0.6" fill="#FFFFFF" />
                      <rect x="40.4" y="48.5" width="2.4" height="2.4" rx="0.6" fill="#FFFFFF" />
                    </g>
                  )}

                  {mood === PIP_MOODS.NEUTRAL && (
                    <path
                      d="M32 50.5 Q40 53.5 48 50.5"
                      fill="none"
                      stroke="#3B3540"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.SAD && (
                    <path
                      d="M31 55.5 Q40 48.5 49 55.5"
                      fill="none"
                      stroke="#3A2838"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.BORED && (
                    <path
                      d="M32 52 Q40 50.5 48 53"
                      fill="none"
                      stroke="#3B3540"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}

                  {mood === PIP_MOODS.MISSED_YOU && (
                    <g>
                      <path
                        d="M30 47 Q40 62 50 47 Q40 49 30 47 Z"
                        fill="#872B47"
                        stroke="#3F1625"
                        strokeWidth="1.4"
                      />
                      <ellipse cx="40" cy="54.5" rx="5.5" ry="3.2" fill="#F48CA5" />
                    </g>
                  )}

                  {mood === PIP_MOODS.ANNOYED && (
                    <path
                      d={
                        isEscalatedAnnoyed
                          ? 'M29 54 L34.5 50.5 L40 54 L45.5 50.5 L51 54'
                          : 'M31 54 Q40 47.5 49 54'
                      }
                      fill="none"
                      stroke="#3A1820"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>
              </div>

              {/* LAYER Z = 23px: 3D Bunny Muzzle & Twitching Pink Nose */}
              <div
                className="pointer-events-none absolute inset-x-0 top-[27px] flex flex-col items-center sm:top-[30px]"
                style={{ transform: 'translateZ(14px)' }}
              >
                <div
                  className="h-2.5 w-6 rounded-full shadow-xs"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 30%, #F7F1EB 0%, #DDD4CB 100%)',
                  }}
                />
                <div
                  className={`-mt-2.5 h-2 w-2.5 rounded-[45%_45%_60%_60%] border border-[#B85F68]/40 shadow-xs ${
                    mood === PIP_MOODS.HAPPY || mood === PIP_MOODS.MISSED_YOU
                      ? 'pip-nose-twitch'
                      : ''
                  }`}
                  style={{
                    background: 'linear-gradient(180deg, #F5A3AA 0%, #DF737E 100%)',
                  }}
                />
              </div>
            </div>

            {/* LAYER Z = 27px: 3D Navy Officer Police Cap + Curved Visor + Z = 34px Gold Shield */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[21px] flex flex-col items-center sm:top-[24px]"
              style={{
                transform: 'translateZ(26px)',
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Cap Crown */}
              <div
                className="relative h-6 w-[52px] rounded-t-[24px] rounded-b-sm border border-white/15 shadow-lg sm:h-[26px] sm:w-[58px]"
                style={{
                  background:
                    'linear-gradient(160deg, #324973 0%, #223252 55%, #16223A 100%)',
                  boxShadow:
                    'inset 0 2px 5px rgba(255,255,255,0.22), 0 4px 8px rgba(0,0,0,0.4)',
                }}
              >
                {/* Gold Side Trim Bar */}
                <div className="absolute bottom-1 left-1 h-1 w-2.5 rounded-xs bg-[#E7C675]" />
              </div>

              {/* Curved Cap Visor + Mood-Tinted 3D Holographic Visor Lens */}
              <div
                className="-mt-1.5 h-2.5 w-[56px] rounded-b-full border-b border-white/25 shadow-md transition-all duration-500 sm:w-[62px]"
                style={{
                  transform: 'translateZ(6px) rotateX(24deg)',
                  background: `${moodMeta.visorGradient}, linear-gradient(180deg, #1E2C47 0%, #111A2D 100%)`,
                  boxShadow: `0 2px 10px ${moodMeta.glowRgba}`,
                }}
              />

              {/* Proud 3D Metallic CivicSense Skyline Shield Badge */}
              <div
                className="absolute inset-x-0 top-1 mx-auto flex h-4 w-4 items-center justify-center rounded-b-full rounded-t-xs border border-[#FFF2C4]/70 shadow-md sm:h-[18px] sm:w-[18px]"
                style={{
                  transform: 'translateZ(10px)',
                  background:
                    'linear-gradient(145deg, #FCE7A6 0%, #DFB353 55%, #A67B28 100%)',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
                }}
              >
                <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" aria-hidden="true">
                  <path
                    d="M3 13 V8 H5 V6 H7 V3 H9 V6 H11 V8 H13 V13 Z"
                    fill="#1D2B48"
                  />
                </svg>
              </div>
            </div>

            {/* LAYER Z = 38px: Floating 3D Glossy Mood Emblems (high-parallax 3D overlays) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{ transform: 'translateZ(38px)', transformStyle: 'preserve-3d' }}
            >
              {mood === PIP_MOODS.HAPPY && (
                <>
                  <span
                    className="pip-float-prop absolute right-0 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-emerald-200/50 text-xs shadow-lg"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #6EE7B7 0%, #10B981 65%, #047857 100%)',
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.45)',
                    }}
                  >
                    ✨
                  </span>
                </>
              )}

              {mood === PIP_MOODS.NEUTRAL && (
                <span
                  className="pip-float-prop absolute right-0 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-sky-200/45 text-[11px] shadow-lg"
                  style={{
                    background:
                      'radial-gradient(circle at 30% 30%, #93C5FD 0%, #4E7DB1 65%, #1E3A5F 100%)',
                    boxShadow: '0 4px 12px rgba(78, 125, 177, 0.45)',
                  }}
                >
                  📋
                </span>
              )}

              {mood === PIP_MOODS.SAD && (
                <>
                  <span
                    className="pip-float-zzz absolute right-0 top-3 flex h-6 w-6 items-center justify-center rounded-full border border-sky-200/55 text-xs shadow-lg"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #BAE6FD 0%, #3B82F6 68%, #1D4ED8 100%)',
                      boxShadow: '0 4px 12px rgba(59, 130, 246, 0.5)',
                    }}
                  >
                    💧
                  </span>
                  <span
                    className="pip-float-prop absolute left-0 top-5 flex h-5 w-5 items-center justify-center rounded-full border border-rose-200/50 text-[10px] shadow-md"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #FDA4AF 0%, #FB7185 75%)',
                    }}
                  >
                    !
                  </span>
                </>
              )}

              {mood === PIP_MOODS.BORED && (
                <>
                  <span
                    className="pip-float-zzz absolute right-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-amber-200/45 text-[11px] font-black text-amber-950 shadow-lg"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #FDE68A 0%, #F59E0B 70%, #B45309 100%)',
                      boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)',
                    }}
                  >
                    Z
                  </span>
                  <span
                    className="pip-float-zzz-delay absolute -right-1 top-8 flex h-4 w-4 items-center justify-center rounded-full border border-amber-200/40 text-[9px] font-bold text-amber-950 shadow-md"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #FEF3C7 0%, #D97706 80%)',
                    }}
                  >
                    z
                  </span>
                </>
              )}

              {mood === PIP_MOODS.MISSED_YOU && (
                <>
                  <span
                    className="pip-float-heart absolute right-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-pink-200/60 text-xs shadow-lg"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #F9A8D4 0%, #EC4899 65%, #9D174D 100%)',
                      boxShadow: '0 4px 14px rgba(236, 72, 153, 0.55)',
                    }}
                  >
                    💖
                  </span>
                  <span
                    className="pip-float-prop absolute left-0 top-5 flex h-5 w-5 items-center justify-center rounded-full border border-violet-200/50 text-[10px] shadow-md"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #DDD6FE 0%, #8B5CF6 75%)',
                    }}
                  >
                    ✦
                  </span>
                </>
              )}

              {mood === PIP_MOODS.ANNOYED && (
                <>
                  <span
                    className="pip-float-anger absolute right-0 top-2 flex h-6 w-6 items-center justify-center rounded-full border border-rose-200/60 text-xs shadow-lg"
                    style={{
                      background:
                        'radial-gradient(circle at 30% 30%, #FDA4AF 0%, #E11D48 68%, #881337 100%)',
                      boxShadow: '0 4px 14px rgba(225, 29, 72, 0.55)',
                    }}
                  >
                    💢
                  </span>
                  {isEscalatedAnnoyed && (
                    <span
                      className="pip-float-steam absolute left-0 top-3 flex h-5 w-5 items-center justify-center rounded-full border border-orange-200/50 text-[10px] shadow-md"
                      style={{
                        background:
                          'radial-gradient(circle at 30% 30%, #FED7AA 0%, #F97316 70%, #C2410C 100%)',
                      }}
                    >
                      💨
                    </span>
                  )}
                </>
              )}
            </div>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

export default OfficerPip3DAvatar;
