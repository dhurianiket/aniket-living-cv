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
 * Rich ambient neural starfield rendered on a single GPU-composited `<canvas>`
 * with subtle constellation connections between nearby particles so the page
 * background never looks blank. Pauses on hidden tabs & renders statically on reduceMotion.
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
      const count = reduceMotion ? 26 : width < 768 ? 30 : 54;
      stars = Array.from({ length: count }, (_, i) => ({
        x: ((i * 137.508) % 100) * 0.01 * width,
        y: ((i * 73.13) % 100) * 0.01 * height,
        r: (i % 3) * 0.65 + 1.0,
        vx: ((i % 2 === 0 ? 1 : -1) * (5 + (i % 5))) * 0.028,
        vy: -(6 + (i % 6)) * 0.032,
        alpha: 0.24 + (i % 4) * 0.1,
        phase: i * 0.7,
        tint: i % 4 === 0 ? "138, 43, 226" : i % 6 === 0 ? "212, 175, 55" : "0, 240, 255",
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

      // Draw subtle constellation links between nearby particles
      const maxDist = width < 768 ? 115 : 145;
      ctx.lineWidth = 0.7;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        if (animate) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.y < -12) a.y = height + 12;
          if (a.x < -12) a.x = width + 12;
          if (a.x > width + 12) a.x = -12;
        }
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const linkAlpha = (1 - dist / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(0, 240, 255, ${linkAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw particles with soft glow
      for (const star of stars) {
        const twinkle = animate ? 0.68 + 0.32 * Math.sin(time * 0.0014 + star.phase) : 1;
        ctx.fillStyle = `rgba(${star.tint}, ${(star.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reduceMotion) {
      drawFrame(0, false);
      return () => window.removeEventListener("resize", resize);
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
