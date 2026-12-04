import React, { Suspense, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, Code, Sparkles, Zap, LayoutTemplate, Play, Box, Command } from "lucide-react";
import { cn } from "../utils";
import { useAppState } from "../AppStateContext";
import { hasWebGLSupport } from "../lib/webgl";

const HeroCanvas3D = React.lazy(() =>
  import("./HeroCanvas3D").then((m) => ({ default: m.HeroCanvas3D }))
);

export function Hero() {
  const {
    mode,
    setCaseStudyOpen,
    setCaseStudyTopic,
    setMiniBrainOpen,
    setCommandPaletteOpen,
    reduceMotion,
  } = useAppState();

  const [showcaseView, setShowcaseView] = useState<"hologram" | "core">("hologram");
  const [canWebGL, setCanWebGL] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  // Direct DOM refs — zero React re-renders during pointer movement
  const gridRef = useRef<HTMLDivElement>(null);
  const starLayerRef = useRef<HTMLDivElement>(null);
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const cardTiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanWebGL(hasWebGLSupport());
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const disableTilt = reduceMotion || !isDesktop;

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  const getPrimaryButtonText = () => {
    if (mode === "founder") return "View Aegis Health AI";
    if (mode === "creative") return "View Visual Work";
    return "View Projects";
  };

  const getPrimaryButtonIcon = () => {
    if (mode === "founder") return <LayoutTemplate className="w-4 h-4" />;
    if (mode === "creative") return <Play className="w-4 h-4" />;
    return <Code className="w-4 h-4" />;
  };

  const applyTilt = (rX: number, rY: number) => {
    if (gridRef.current) {
      gridRef.current.style.transform = `rotateX(68deg) translateY(${rX * 1.6}px) translateX(${rY * 1.6}px) translateZ(-80px)`;
    }
    if (starLayerRef.current) {
      starLayerRef.current.style.transform = `translate3d(${rY * 0.4}px, ${rX * 0.4}px, 0)`;
    }
    if (leftColumnRef.current) {
      leftColumnRef.current.style.transform = `rotateX(${rX * 0.22}deg) rotateY(${rY * 0.22}deg)`;
    }
    if (cardTiltRef.current && showcaseView === "hologram") {
      cardTiltRef.current.style.transform = `rotateX(${rX}deg) rotateY(${rY}deg)`;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (disableTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rX = -(y / (rect.height / 2)) * 11;
    const rY = (x / (rect.width / 2)) * 11;
    applyTilt(rX, rY);
  };

  const handleMouseLeave = () => {
    if (disableTilt) return;
    applyTilt(0, 0);
  };

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] flex flex-col justify-center px-6 sm:px-12 xl:px-24 pt-28 pb-24 z-10 overflow-hidden cursor-default"
      style={{ perspective: "1200px" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Hero Ambient Mode Glow */}
      <motion.div
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] md:w-[780px] md:h-[780px] blur-[110px] md:blur-[190px] rounded-full pointer-events-none -z-10 transition-colors duration-700",
          mode === "creative" || mode === "founder" ? "bg-brand-violet/20" : "bg-brand-cyan/18"
        )}
        animate={reduceMotion ? { opacity: 0.45, scale: 1 } : { scale: [1, 1.05, 1], opacity: [0.3, 0.55, 0.3] }}
        transition={reduceMotion ? { duration: 0.3 } : { duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Interactive 3D Cyber Net Grid */}
      {!reduceMotion && (
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden pointer-events-none -z-10 bg-brand-black"
          style={{ perspective: "1000px" }}
        >
          <div
            ref={gridRef}
            className="absolute inset-[-60%] bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] [background-size:48px_48px] opacity-80 transition-transform duration-300 ease-out"
            style={{
              transform: "rotateX(68deg) translateZ(-80px)",
              transformOrigin: "center center",
            }}
          />
          <div
            ref={starLayerRef}
            className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.025)_1px,transparent_1.5px)] [background-size:32px_32px] opacity-80 transition-transform duration-300 ease-out"
          />
          <div className="absolute top-[45%] left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-brand-cyan/30 to-transparent" />
          <div className="absolute top-[45%] left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-brand-violet/20 to-transparent mt-4" />
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-center relative">
        {/* Left column */}
        <motion.div
          ref={leftColumnRef}
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
          className="lg:col-span-7 space-y-4 relative transition-transform duration-200 ease-out"
          style={{ transformStyle: disableTilt ? "flat" : "preserve-3d" }}
        >
          <div
            className="flex items-center gap-2 sm:gap-2.5 mb-3 text-brand-cyan font-mono text-[10px] sm:text-xs tracking-wider sm:tracking-widest uppercase bg-brand-cyan/5 border border-brand-cyan/25 px-3 sm:px-3.5 py-1.5 rounded-full w-fit max-w-full relative shadow-[0_0_15px_rgba(0,240,255,0.1)]"
            style={{ transform: disableTilt ? "none" : "translateZ(26px)" }}
          >
            <img
              src="/aniket-portrait.jpg"
              alt="Aniket Dhuri"
              width={24}
              height={24}
              fetchPriority="high"
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover object-top border border-brand-cyan/50 shrink-0"
            />
            <Sparkles className={cn("w-3.5 h-3.5 text-brand-cyan shrink-0", !reduceMotion && "animate-pulse")} />
            <span className="truncate">SYSTEM.ONLINE // ANIKET DHURI</span>
            <span className="w-2 h-2 rounded-full bg-brand-green shrink-0" aria-hidden="true" />
          </div>

          <h1
            className="font-display text-4xl sm:text-6xl md:text-7xl xl:text-[5.25rem] font-bold tracking-tighter mb-5 leading-[1.04] select-text"
            style={{ transform: disableTilt ? "none" : "translateZ(46px)" }}
          >
            I build{" "}
            <span className={cn(mode === "creative" ? "text-gradient-violet" : "text-gradient-cyan")}>
              intelligent systems
            </span>
            <br />
            and{" "}
            <span className={cn(mode === "creative" ? "text-gradient-cyan" : "text-gradient-violet")}>
              creative tech.
            </span>
          </h1>

          <p
            className="font-sans text-sm sm:text-base md:text-lg text-gray-300 max-w-2xl mb-7 sm:mb-9 leading-relaxed font-normal"
            style={{ transform: disableTilt ? "none" : "translateZ(18px)" }}
          >
            I&apos;m <span className="text-white font-semibold">Aniket Dhuri</span> —{" "}
            <span className="text-brand-cyan font-semibold">Product Manager</span>,{" "}
            <span className="text-brand-violet font-semibold">AI Generalist</span>, and{" "}
            <span className="text-[#D4AF37] font-semibold">Chief OTT Architect</span> based in India. Founder of{" "}
            <span className="text-white font-medium">Aegis Health AI</span> (NVIDIA Inception &amp; Google for Startups backed), architect of{" "}
            <span className="text-white font-medium">Deoyani Movies OTT</span>, and{" "}
            <span className="text-white font-medium">Anamika Tours</span>.
          </p>

          <div
            className="flex flex-wrap gap-3 sm:gap-4 font-mono text-xs"
            style={{ transform: disableTilt ? "none" : "translateZ(34px)" }}
          >
            <button
              type="button"
              onClick={() => {
                if (mode === "founder") {
                  setCaseStudyTopic("aegis");
                  setCaseStudyOpen(true);
                } else {
                  scrollTo("projects");
                }
              }}
              className="group relative px-5 sm:px-6 py-3 sm:py-3.5 bg-brand-black border border-brand-cyan text-brand-cyan overflow-hidden rounded-lg transition-[border-color,box-shadow,background-color] duration-200 hover:shadow-[0_0_22px_rgba(0,240,255,0.28)] flex items-center gap-2 cursor-pointer font-bold tracking-wider"
            >
              <div className="absolute inset-0 bg-brand-cyan/10 translate-y-full group-hover:translate-y-0 transition-transform duration-200 ease-out" />
              <span className="relative flex items-center gap-2 z-10">
                {getPrimaryButtonIcon()} {getPrimaryButtonText()}
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollTo("hire")}
              className="px-5 sm:px-6 py-3 sm:py-3.5 bg-white text-black font-semibold rounded-lg flex items-center gap-2 hover:bg-gray-200 transition-colors duration-200 cursor-pointer"
            >
              <Zap className="w-4 h-4 hidden sm:block" /> Hire Me
            </button>

            <button
              type="button"
              onClick={() => setMiniBrainOpen(true)}
              className="group relative px-5 sm:px-6 py-3 sm:py-3.5 rounded-lg overflow-hidden glass-panel border-white/10 hover:border-brand-violet/45 hover:shadow-[0_0_20px_rgba(138,43,226,0.2)] hover:bg-brand-violet/5 transition-[border-color,box-shadow,background-color] duration-200 flex items-center gap-2.5 cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                <path d="M12 2L18 9L12 22L6 9L12 2Z" fill="rgba(138,43,226,0.3)" stroke="url(#obsidian-gradient-hero)" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M12 2L15 9L12 22M12 2L9 9L12 22M6 9H18" stroke="url(#obsidian-gradient-hero)" strokeWidth="1" strokeOpacity="0.7" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="obsidian-gradient-hero" x1="6" y1="2" x2="18" y2="22" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#00f0ff" />
                    <stop offset="0.5" stopColor="#8a2be2" />
                    <stop offset="1" stopColor="#00ff66" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="font-mono tracking-widest text-gray-200 group-hover:text-white transition-colors uppercase">
                Mini Brain
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open Command Palette"
              className="hidden sm:flex items-center gap-2 px-4 py-3 sm:py-3.5 rounded-lg glass-panel border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/35 transition-[border-color,color,background-color] duration-200 cursor-pointer"
            >
              <Command className="w-3.5 h-3.5 text-brand-cyan" />
              <span className="font-mono text-xs">Jump</span>
              <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/10 border border-white/10 text-gray-300">⌘K</kbd>
            </button>
          </div>

          {/* Direct Project & Lab Pills */}
          <div
            className="flex flex-wrap items-center gap-2 pt-5 border-t border-white/5 font-mono text-[11px]"
            style={{ transform: disableTilt ? "none" : "translateZ(20px)" }}
          >
            <span className="text-gray-400 uppercase tracking-wider mr-0.5 text-[10px]">Blueprints:</span>
            <button
              type="button"
              onClick={() => {
                setCaseStudyTopic("aegis");
                setCaseStudyOpen(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-violet/10 hover:bg-brand-violet/20 border border-brand-violet/30 rounded-full font-mono text-brand-violet transition-colors cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-brand-violet" />
              Aegis Health AI v2.1
            </button>

            <button
              type="button"
              onClick={() => {
                setCaseStudyTopic("deoyani");
                setCaseStudyOpen(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 rounded-full font-mono text-[#D4AF37] transition-colors cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
              Deoyani OTT
            </button>

            <button
              type="button"
              onClick={() => {
                setCaseStudyTopic("anamika");
                setCaseStudyOpen(true);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-full font-mono text-emerald-400 transition-colors cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Anamika Tours
            </button>

            <button
              type="button"
              onClick={() => scrollTo("skills")}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/25 rounded-full font-mono text-brand-cyan transition-colors cursor-pointer"
            >
              <Box className="w-3 h-3" />
              3D Skills
            </button>
          </div>
        </motion.div>

        {/* Right side: Hybrid Executive Portrait Hologram + Interactive WebGL 3D Core */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <div
            className="w-full max-w-[395px] aspect-[4/4.75] relative select-none rounded-2xl"
            style={{ perspective: "1000px" }}
          >
            <div
              ref={cardTiltRef}
              className="w-full h-full glass-panel border border-brand-cyan/30 rounded-2xl relative transition-transform duration-200 ease-out shadow-[0_0_50px_rgba(0,240,255,0.12)] overflow-hidden"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* WebGL 3D Obsidian Neural Core canvas (layered softly in Hologram, full interactive draggable in Core) */}
              {canWebGL && !reduceMotion && (
                <Suspense fallback={null}>
                  <div
                    className={cn(
                      "absolute inset-0 transition-opacity duration-300",
                      showcaseView === "core" ? "opacity-100 z-20" : "opacity-55 z-10 pointer-events-none"
                    )}
                  >
                    <HeroCanvas3D mode={mode} variant={showcaseView} reduceMotion={reduceMotion} />
                  </div>
                </Suspense>
              )}

              {/* Executive Portrait overlay in Hologram mode */}
              <div
                className={cn(
                  "absolute inset-0 transition-opacity duration-300",
                  showcaseView === "core" ? "opacity-0 pointer-events-none" : "opacity-100"
                )}
              >
                <img
                  src="/aniket-portrait.jpg"
                  alt="Aniket Dhuri - Product Manager, AI Generalist & Chief OTT Architect"
                  width={395}
                  height={469}
                  fetchPriority="high"
                  className="w-full h-full object-cover object-top filter brightness-[0.95] contrast-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-black via-brand-black/35 to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-b from-brand-black/65 via-transparent to-brand-black/90 pointer-events-none" />
              </div>

              {/* Hologram / 3D Core Mode Switch + Header Badge */}
              <div className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between gap-2">
                <div className="px-2.5 py-1.5 bg-brand-black/90 backdrop-blur-md border border-brand-cyan/45 rounded-lg flex items-center gap-2 text-[10px] font-mono text-white shadow-[0_0_15px_rgba(0,240,255,0.2)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-cyan" />
                  <span className="font-bold tracking-wider text-brand-cyan">ANIKET DHURI</span>
                </div>

                <div
                  role="tablist"
                  aria-label="Hero showcase view"
                  className="flex items-center p-0.5 rounded-lg bg-brand-black/90 backdrop-blur-md border border-white/15"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={showcaseView === "hologram"}
                    onClick={() => setShowcaseView("hologram")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider transition-colors cursor-pointer",
                      showcaseView === "hologram"
                        ? "bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30"
                        : "text-gray-400 hover:text-white border border-transparent"
                    )}
                  >
                    Hologram
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={showcaseView === "core"}
                    onClick={() => setShowcaseView("core")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider transition-colors flex items-center gap-1 cursor-pointer",
                      showcaseView === "core"
                        ? "bg-brand-violet/25 text-white border border-brand-violet/45"
                        : "text-gray-400 hover:text-white border border-transparent"
                    )}
                  >
                    <Box className="w-3 h-3" />
                    3D Core
                  </button>
                </div>
              </div>

              {/* Drag instruction when interactive 3D Core is focused */}
              {showcaseView === "core" && (
                <div className="absolute top-14 inset-x-4 z-30 flex justify-center pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-brand-black/80 border border-brand-violet/35 text-[10px] font-mono text-gray-200 backdrop-blur-md">
                    Drag to spin 3D Core · Mode: {mode.toUpperCase()}
                  </span>
                </div>
              )}

              {/* Bottom live stats telemetry readout */}
              <div className="absolute inset-x-3 bottom-3 z-30 p-3.5 bg-brand-black/90 backdrop-blur-md border border-white/10 rounded-xl font-mono text-[10px] text-gray-300 space-y-1.5 shadow-2xl pointer-events-none">
                <div className="flex justify-between items-center text-white border-b border-white/10 pb-1.5">
                  <span className="flex items-center gap-1.5 font-bold text-[11px] text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                    FOUNDER &amp; CHIEF ARCHITECT
                  </span>
                  <span className="text-[9px] text-brand-cyan font-mono font-semibold">VERIFIED</span>
                </div>
                <div className="flex justify-between text-[9.5px] gap-2">
                  <span className="text-gray-400">Aegis Health AI:</span>
                  <span className="text-brand-cyan font-semibold truncate">Founder · NVIDIA Inception</span>
                </div>
                <div className="flex justify-between text-[9.5px] gap-2">
                  <span className="text-gray-400">Deoyani OTT:</span>
                  <span className="text-[#D4AF37] font-semibold truncate">Chief Architect (Live D2C)</span>
                </div>
                <div className="flex justify-between text-[9.5px] gap-2">
                  <span className="text-gray-400">Anamika Tours:</span>
                  <span className="text-emerald-400 font-semibold truncate">Product &amp; Edge AI Architect</span>
                </div>
                <div className="flex justify-between text-[9.5px] gap-2">
                  <span className="text-gray-400">Creative Direction:</span>
                  <span className="text-brand-violet font-semibold truncate">Sr. Video Editor (5+ Yrs)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollTo("skills")}
        className="mt-10 lg:mt-0 lg:absolute lg:bottom-8 lg:left-12 xl:left-24 mx-auto lg:mx-0 flex items-center gap-2 text-gray-400 font-mono text-xs tracking-widest cursor-pointer hover:text-white transition-colors whitespace-nowrap"
      >
        <span>EXPLORE 3D SKILLS</span>
        <ChevronDown className="w-4 h-4" />
      </button>
    </section>
  );
}
