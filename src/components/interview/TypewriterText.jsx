import { useEffect, useRef, useState } from 'react';

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function TypewriterText({ text, speedMs = 20, onComplete, className = '' }) {
  const [displayedCount, setDisplayedCount] = useState(() =>
    prefersReducedMotion() ? text.length : 0
  );
  const onCompleteRef = useRef(onComplete);
  const completedForTextRef = useRef(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    completedForTextRef.current = null;

    if (!text) {
      return undefined;
    }

    if (prefersReducedMotion()) {
      const immediateTimer = window.setTimeout(() => {
        setDisplayedCount(text.length);
        if (completedForTextRef.current !== text) {
          completedForTextRef.current = text;
          onCompleteRef.current?.();
        }
      }, 0);
      return () => window.clearTimeout(immediateTimer);
    }

    const resetTimer = window.setTimeout(() => {
      setDisplayedCount(0);
    }, 0);

    let currentIndex = 0;
    const intervalId = window.setInterval(() => {
      currentIndex += 1;
      setDisplayedCount(currentIndex);

      if (currentIndex >= text.length) {
        window.clearInterval(intervalId);
        if (completedForTextRef.current !== text) {
          completedForTextRef.current = text;
          onCompleteRef.current?.();
        }
      }
    }, speedMs);

    return () => {
      window.clearTimeout(resetTimer);
      window.clearInterval(intervalId);
    };
  }, [text, speedMs]);

  const isTyping = displayedCount < text.length;
  const visibleText = text.slice(0, displayedCount);

  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {visibleText}
        {isTyping && (
          <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#FF7A00] align-middle motion-reduce:hidden" />
        )}
      </span>
    </p>
  );
}

export default TypewriterText;
