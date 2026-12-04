import { useEffect, useRef } from "react";
import { useAppState } from "../AppStateContext";

/**
 * Top 2px scroll-progress hairline driven natively by CSS Scroll-Driven Animations
 * (`animation-timeline: scroll()`) with a lightweight rAF-throttled fallback for browsers
 * without native scroll-timeline support.
 */
export function ScrollProgressRail() {
  const { reduceMotion } = useAppState();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduceMotion) return;
    if (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()")) {
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = barRef.current;
      if (!el) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none overflow-hidden bg-transparent"
    >
      <div
        ref={barRef}
        className="scroll-progress-rail-bar h-full w-full shadow-[0_0_10px_rgba(0,240,255,0.65)]"
      />
    </div>
  );
}
