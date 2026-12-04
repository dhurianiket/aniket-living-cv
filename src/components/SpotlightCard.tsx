import React, { useRef, useCallback } from "react";
import { cn } from "../utils";
import { useAppState } from "../AppStateContext";

export type SpotlightAccent = "cyan" | "violet" | "gold" | "emerald";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accent?: SpotlightAccent;
  children: React.ReactNode;
  highlighted?: boolean;
}

const ACCENT_SPOT: Record<SpotlightAccent, string> = {
  cyan: "rgba(0, 240, 255, 0.14)",
  violet: "rgba(138, 43, 226, 0.18)",
  gold: "rgba(212, 175, 55, 0.16)",
  emerald: "rgba(16, 185, 129, 0.16)",
};

const ACCENT_BORDER: Record<SpotlightAccent, string> = {
  cyan: "hover:border-brand-cyan/35",
  violet: "hover:border-brand-violet/40",
  gold: "hover:border-[#D4AF37]/40",
  emerald: "hover:border-emerald-400/35",
};

const ACCENT_HIGHLIGHT: Record<SpotlightAccent, string> = {
  cyan: "border-brand-cyan/50 shadow-[0_0_28px_rgba(0,240,255,0.12)]",
  violet: "border-brand-violet/50 shadow-[0_0_28px_rgba(138,43,226,0.16)]",
  gold: "border-[#D4AF37]/45 shadow-[0_0_28px_rgba(212,175,55,0.12)]",
  emerald: "border-emerald-400/45 shadow-[0_0_28px_rgba(16,185,129,0.12)]",
};

/**
 * Spatial glass card with pointer-follow specular radial spotlight.
 * Updates DOM style directly on an isolated overlay element (0 React re-renders per mouse move)
 * and disables pointer tracking under `reduceMotion` or coarse touch pointers.
 */
export function SpotlightCard({
  accent = "cyan",
  highlighted = false,
  className,
  children,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightCardProps) {
  const { reduceMotion } = useAppState();
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseMove?.(e);
      if (reduceMotion || !overlayRef.current) return;
      if (typeof window !== "undefined" && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      overlayRef.current.style.opacity = "1";
      overlayRef.current.style.background = `radial-gradient(360px circle at ${x}px ${y}px, ${ACCENT_SPOT[accent]}, transparent 70%)`;
    },
    [accent, onMouseMove, reduceMotion]
  );

  const handleLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseLeave?.(e);
      if (overlayRef.current) {
        overlayRef.current.style.opacity = "0";
      }
    },
    [onMouseLeave]
  );

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn(
        "glass-panel relative overflow-hidden rounded-2xl transition-[border-color,box-shadow,background-color] duration-200",
        ACCENT_BORDER[accent],
        highlighted && ACCENT_HIGHLIGHT[accent],
        className
      )}
      {...rest}
    >
      <div
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
