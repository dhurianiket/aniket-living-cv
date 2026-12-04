import { useEffect, useRef } from "react";
import { useAppState } from "../AppStateContext";

interface Star {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  tint: string;
}

/**
 * Lightweight ambient starfield rendered on a single GPU-composited `<canvas>`
 * instead of 16 individual animated DOM nodes. Draws once statically when
 * `reduceMotion` is active and pauses automatically when tab is hidden.
 */
export function BackgroundParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reduceMotion } = useAppState();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let stars: Star[] = [];

    const buildStars = () => {
      const count = reduceMotion ? 22 : width < 768 ? 26 : 42;
      stars = Array.from({ length: count }, (_, i) => ({
        x: ((i * 137.508) % 100) * 0.01 * width,
        y: ((i * 73.13) % 100) * 0.01 * height,
        r: (i % 3) * 0.55 + 0.85,
        vx: ((i % 2 === 0 ? 1 : -1) * (4 + (i % 5))) * 0.015,
        vy: -(5 + (i % 6)) * 0.025,
        alpha: 0.14 + (i % 4) * 0.07,
        phase: i * 0.7,
        tint: i % 5 === 0 ? "138, 43, 226" : i % 7 === 0 ? "212, 175, 55" : "0, 240, 255",
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const drawFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        if (animate) {
          star.x += star.vx;
          star.y += star.vy;
          if (star.y < -8) star.y = height + 8;
          if (star.x < -8) star.x = width + 8;
          if (star.x > width + 8) star.x = -8;
        }
        const twinkle = animate ? 0.65 + 0.35 * Math.sin(time * 0.0012 + star.phase) : 1;
        ctx.fillStyle = `rgba(${star.tint}, ${(star.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reduceMotion) {
      drawFrame(0, false);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    let rafId = 0;
    const loop = (now: number) => {
      rafId = 0;
      if (document.hidden) return;
      drawFrame(now, true);
      rafId = window.requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      } else if (document.hidden && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduceMotion]);

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0 bg-gradient-futuristic" />
    </div>
  );
}
