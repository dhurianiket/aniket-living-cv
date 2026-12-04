import React, { useState } from "react";
import { useAppState, ViewMode } from "../AppStateContext";
import {
  Briefcase,
  Rocket,
  Palette,
  Sparkles,
  Activity,
  MinusCircle,
  AlertTriangle,
  X,
  ShieldAlert,
  Key,
  FileText,
  Search,
  Layers,
} from "lucide-react";
import { cn } from "../utils";
import { getFirebaseConfigStatus } from "../lib/firebase";

export function Header() {
  const {
    mode,
    setMode,
    setScanModalOpen,
    setCommandPaletteOpen,
    reduceMotion,
    setReduceMotion,
  } = useAppState();
  const [showWarningDetails, setShowWarningDetails] = useState(false);
  const configStatus = getFirebaseConfigStatus();

  const modes: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: "default", label: "Default", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "recruiter", label: "Recruiter", icon: <Briefcase className="w-3.5 h-3.5" /> },
    { id: "founder", label: "Founder", icon: <Rocket className="w-3.5 h-3.5" /> },
    { id: "creative", label: "Creative", icon: <Palette className="w-3.5 h-3.5" /> },
  ];

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 flex flex-col backdrop-blur-lg bg-brand-black/88 border-b border-white/5">
        {/* Top Warning Banner if missing config (DEV mode only) */}
        {import.meta.env.DEV && !configStatus.isConfigured && (
          <div className="bg-gradient-to-r from-brand-amber/10 via-brand-amber/20 to-brand-amber/10 border-b border-brand-amber/15 px-4 sm:px-6 py-2 flex items-center justify-between text-xs font-mono text-brand-amber">
            <div className="flex items-center gap-2 mx-auto sm:mx-0">
              <span className="relative flex h-2 w-2">
                <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-amber opacity-75", reduceMotion && "hidden")} />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-amber" />
              </span>
              <span className="font-display font-semibold select-none">API KEY WARNING:</span>
              <span className="hidden lg:inline text-gray-300">Firebase environment variables are not fully configured.</span>
              <span className="inline lg:hidden text-gray-300">Keys not configured.</span>
            </div>
            <button
              type="button"
              onClick={() => setShowWarningDetails(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-amber/15 hover:bg-brand-amber/25 text-white font-display text-[11px] font-medium transition-colors cursor-pointer"
            >
              <Key className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </div>
        )}

        {/* Main Header Content */}
        <div className="flex items-center justify-between px-2.5 sm:px-6 py-2.5 sm:py-3.5 gap-1.5 sm:gap-2">
          <a
            href="#hero"
            className="font-display font-bold text-white tracking-normal sm:tracking-widest text-[11px] sm:text-sm uppercase flex items-center gap-1.5 sm:gap-2 group cursor-pointer shrink-0 min-w-0"
          >
            <div className="relative shrink-0">
              <img
                src="/aniket-portrait.jpg"
                alt="Aniket Dhuri"
                width={32}
                height={32}
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover object-top border border-brand-cyan/40 group-hover:border-brand-cyan shadow-[0_0_10px_rgba(0,240,255,0.2)] transition-colors"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-brand-black shrink-0",
                  configStatus.isConfigured
                    ? "bg-brand-cyan shadow-[0_0_8px_#00f0ff]"
                    : "bg-brand-amber shadow-[0_0_8px_#ffbf00]"
                )}
              />
            </div>
            <span className="group-hover:text-brand-cyan transition-colors whitespace-nowrap">Aniket Dhuri</span>
            {import.meta.env.DEV && !configStatus.isConfigured && (
              <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-mono bg-brand-amber/10 text-brand-amber uppercase tracking-wider border border-brand-amber/20">
                Offline Mode
              </span>
            )}
          </a>

          {/* Desktop Navigation — tuned across md (768px), lg (1024px), xl (1280px+) with zero wrapping or clipping */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-2 lg:gap-3 xl:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => scrollTo("skills")}
              className="whitespace-nowrap shrink-0 text-xs font-mono text-gray-300 hover:text-brand-cyan transition-colors cursor-pointer"
            >
              3D Skills
            </button>
            <button
              type="button"
              onClick={() => scrollTo("projects")}
              className="whitespace-nowrap shrink-0 text-xs font-mono text-gray-300 hover:text-brand-cyan transition-colors cursor-pointer"
            >
              Systems
            </button>
            <button
              type="button"
              onClick={() => scrollTo("experience")}
              className="hidden xl:inline-block whitespace-nowrap shrink-0 text-xs font-mono text-gray-300 hover:text-brand-violet transition-colors cursor-pointer"
            >
              Experience
            </button>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open Command Palette"
              className="whitespace-nowrap shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-brand-cyan shrink-0" />
              <span className="hidden 2xl:inline">Command</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/50 border border-white/10 text-gray-300">
                ⌘K
              </kbd>
            </button>

            <a
              href="/Aniket_Dhuri_Executive_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Aniket_Dhuri_Executive_Resume.pdf"
              className="whitespace-nowrap shrink-0 flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-full text-xs font-mono bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
              title="Download Executive Resume (PDF)"
            >
              <FileText className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
              <span>Resume</span>
            </a>

            <div className="w-px h-5 bg-white/10 shrink-0" aria-hidden="true" />

            <div className="flex gap-1 p-1 glass-panel rounded-full shrink-0" role="group" aria-label="Persona view modes">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={mode === m.id}
                  aria-label={`Switch to ${m.label} mode`}
                  title={`${m.label} mode`}
                  className={cn(
                    "whitespace-nowrap shrink-0 flex items-center gap-1.5 px-2 xl:px-2.5 py-1 rounded-full text-xs font-mono transition-colors duration-200 cursor-pointer",
                    mode === m.id
                      ? "bg-white/14 text-white"
                      : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
                  )}
                >
                  {m.icon}
                  <span className="hidden xl:inline">{m.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setReduceMotion(!reduceMotion)}
              title={reduceMotion ? "Enable 3D & Motion" : "Reduce Motion"}
              aria-label={reduceMotion ? "Enable 3D & Motion" : "Reduce Motion"}
              className="shrink-0 flex items-center justify-center p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              {reduceMotion ? <MinusCircle className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
            </button>

            {import.meta.env.DEV && !configStatus.isConfigured && (
              <button
                type="button"
                onClick={() => setShowWarningDetails(true)}
                className="whitespace-nowrap shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-mono bg-brand-amber/10 text-brand-amber border border-brand-amber/30 hover:bg-brand-amber/20 transition-colors cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Fix Config</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setScanModalOpen(true)}
              aria-label="Scan Profile"
              className="whitespace-nowrap shrink-0 flex items-center gap-1.5 px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-mono bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30 hover:bg-brand-cyan/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">Scan Profile</span>
              <span className="lg:hidden">Scan</span>
            </button>
          </nav>

          {/* Mobile view buttons */}
          <div className="flex md:hidden items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open Command Search"
              className="flex items-center justify-center w-7 h-7 rounded-full bg-white/5 border border-white/10 text-brand-cyan hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </button>

            <div className="flex gap-0.5 p-0.5 glass-panel rounded-full" role="group" aria-label="Persona view modes">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={mode === m.id}
                  aria-label={`Switch to ${m.label} mode`}
                  className={cn(
                    "flex items-center justify-center w-6 h-6 rounded-full text-xs transition-colors duration-200 cursor-pointer",
                    mode === m.id
                      ? "bg-white/15 text-white"
                      : "text-gray-400 hover:text-gray-200"
                  )}
                >
                  {m.icon || <div className="w-2.5 h-2.5 rounded-full border-2 border-current" />}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setReduceMotion(!reduceMotion)}
              aria-label={reduceMotion ? "Enable Motion" : "Reduce Motion"}
              className="flex items-center justify-center w-7 h-7 rounded-full text-gray-300 hover:bg-white/5 transition-colors cursor-pointer"
            >
              {reduceMotion ? <MinusCircle className="w-3.5 h-3.5" /> : <Activity className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setScanModalOpen(true)}
              aria-label="Scan Profile"
              className="flex items-center justify-center w-7 h-7 rounded-full bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30 hover:bg-brand-cyan/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>

            <a
              href="/Aniket_Dhuri_Executive_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Aniket_Dhuri_Executive_Resume.pdf"
              aria-label="Download Resume PDF"
              className="flex items-center justify-center w-7 h-7 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
              title="Download Resume PDF"
            >
              <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
            </a>
          </div>
        </div>
      </header>

      {/* Developer Config HUD Overlay */}
      {showWarningDetails && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-black/85 backdrop-blur-md p-4">
          <div className="w-full max-w-md glass-panel border border-brand-amber/30 rounded-2xl shadow-[0_20px_50px_rgba(255,191,0,0.15)] bg-gradient-to-b from-[#0c0c1e] to-[#04040a] overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-brand-amber/5">
              <div className="flex items-center gap-2 text-brand-amber">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-display font-semibold text-xs sm:text-sm tracking-wider uppercase">System Config Guard</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowWarningDetails(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <p className="text-xs text-gray-300 leading-relaxed font-sans mb-4">
                Your local dev server is running, but Google Firebase client environment variables are not configured. Telemetry and scan persistence remain in local fallback mode.
              </p>

              <div className="space-y-3 mb-6">
                <div className="text-[10px] uppercase tracking-wider font-mono text-gray-400">Environment Status:</div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono p-2.5 rounded-lg bg-black/40 border border-white/5">
                    <span className="text-gray-400">Source:</span>
                    <span className="text-brand-amber font-semibold">{configStatus.configSource}</span>
                  </div>

                  {configStatus.missingKeys.map((key) => (
                    <div key={key} className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs font-mono p-2.5 rounded-lg bg-brand-amber/5 border border-brand-amber/10 gap-1.5">
                      <span className="text-brand-amber font-medium break-all">{key}</span>
                      <span className="text-[9px] text-[#ff4d4d] bg-[#ff4d4d]/10 px-2 py-0.5 rounded select-none shrink-0 self-start sm:self-center">MISSING</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 px-6 py-4 border-t border-white/5 bg-white/[0.01]">
              <button
                type="button"
                onClick={() => setShowWarningDetails(false)}
                className="px-4 py-2 rounded-xl text-xs font-sans font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                Acknowledge &amp; Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
