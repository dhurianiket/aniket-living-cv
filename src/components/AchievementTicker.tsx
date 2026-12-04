import { useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Pause, Play } from "lucide-react";

const achievements = [
  "Aegis Health AI Approved into NVIDIA Inception Program (Nov 2026)",
  "Approved for Google for Startups Cloud Program & AWS Activate",
  "Aegis Health AI v2.1 Live 24/7 (aegishealthai.co.in) — Multi-Agent Clinical Intelligence",
  "Chief Architect & Developer of Deoyani Movies OTT Platform (deoyanimovies.com)",
  "Launched Anamika Tours (anamikatours.com) — Quiet-Luxury Multilingual Edge AI Travel Platform",
  "Zero-Client-Secret Edge Security & Multi-DRM (Widevine / FairPlay) Anti-Piracy",
  "Live Razorpay TVOD & Idempotent Cloud Firestore Payment Pipelines",
  "5+ Years Senior Video Editing & 4K Theatrical Mastering (Bindhast, Matru Devo Bhavah, Chimani Pakhar)",
  "Special invite from BeerBiceps via Skillhouse",
];

export function AchievementTicker() {
  const { scrollY } = useScroll();
  const [paused, setPaused] = useState(false);

  const opacity = useTransform(scrollY, [300, 500], [0, 1]);
  const y = useTransform(scrollY, [300, 500], [40, 0]);

  return (
    <motion.div
      style={{ opacity, y }}
      className="ticker-container fixed bottom-0 left-0 right-0 z-40 bg-brand-black/92 backdrop-blur-md border-t border-brand-cyan/20 py-2.5 px-3 sm:px-6 shadow-[0_-10px_30px_rgba(0,240,255,0.06)] flex items-center gap-3"
    >
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play achievement ticker" : "Pause achievement ticker"}
        title={paused ? "Play achievement ticker" : "Pause achievement ticker"}
        className="shrink-0 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer z-10"
      >
        {paused ? <Play className="w-3.5 h-3.5 text-brand-cyan" /> : <Pause className="w-3.5 h-3.5 text-brand-cyan" />}
      </button>

      <div className="flex-1 overflow-hidden relative">
        <div
          data-paused={paused ? "true" : "false"}
          className="ticker-track items-center gap-12 whitespace-nowrap"
        >
          {[...achievements, ...achievements].map((text, i) => (
            <span key={i} className="text-xs sm:text-sm font-mono text-gray-300 tracking-wide inline-flex items-center gap-4">
              <span>{text}</span>
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-brand-cyan opacity-60 ml-8" />
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
