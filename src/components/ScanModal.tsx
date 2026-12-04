import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { useAppState } from "../AppStateContext";
import { useScanLog } from "../hooks/useFirebase";
import { X, CheckCircle2, ScanFace, Target, Zap, Briefcase } from "lucide-react";

const scanData = {
  default: {
    summary: "Aniket is a founder, AI Generalist, and Chief Architect shipping NVIDIA Inception & Google for Startups backed clinical AI (Aegis Health AI), zero-trust OTT streaming (Deoyani Movies), and edge AI travel platforms (Anamika Tours).",
    strengths: ["Multi-Agent AI & Edge Cloud", "OTT Streaming & Multi-DRM", "Zero-Leak App Security", "4K Creative Direction"],
    roles: ["AI Generalist", "Chief Architect", "Product Manager", "Founding Engineer"],
    projectTypes: ["Clinical & Enterprise AI", "Enterprise OTT Streaming", "Cloudflare Edge Platforms", "Interactive 3D SaaS"]
  },
  recruiter: {
    summary: "Aniket is a full-stack technical architect and AI Generalist with a verified track record launching production revenue platforms across HealthTech, OTT Media, and TravelTech.",
    strengths: ["React 19 & Cloudflare Edge", "Vertex AI / Gemini / NIM", "Zero-Leak Security & CI", "Cross-Functional Leadership"],
    roles: ["AI Generalist", "Chief Architect", "Full-Stack Engineer", "Technical Product Manager"],
    projectTypes: ["Web & Mobile OTT Portals", "Multi-Agent AI Apps", "Hardened Edge Gateways", "Consumer SaaS"]
  },
  founder: {
    summary: "Aniket is a 0-to-1 technical founder accepted into NVIDIA Inception, Google for Startups, and AWS Activate — balancing architectural rigor, security, and rapid shipping velocity.",
    strengths: ["0-to-1 Product Architecture", "Multi-Cloud Startup Scaling", "Payment & DRM Pipelines", "India DPDP & Security"],
    roles: ["Technical Co-Founder", "Chief Architect", "Founding Engineer", "AI Systems Lead"],
    projectTypes: ["0-to-1 AI Startups", "OTT Streaming & TVOD", "HealthTech Informatics", "Edge AI Gateways"]
  },
  creative: {
    summary: "Aniket bridges 5+ years of 4K theatrical post-production and DaVinci Resolve color grading with modern React, GSAP, MapLibre, and Blender 3D engineering.",
    strengths: ["4K Theatrical Mastering", "Senior Video Editing", "Blender 3D & UI Motion", "Omni-Channel Growth"],
    roles: ["Creative Technologist", "Sr. Video Editor", "Post-Production Lead", "Design Engineer"],
    projectTypes: ["Theatrical OTT Platforms", "Quiet-Luxury Brand Sites", "Launch Reels & Trailers", "3D Web Experiences"]
  }
};

export function ScanModal() {
  const { mode, isScanModalOpen, setScanModalOpen, reduceMotion } = useAppState();
  const { recordScan } = useScanLog();
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    if (isScanModalOpen) {
      recordScan(mode, JSON.stringify(scanData[mode]));
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setScanModalOpen(false);
      };
      window.addEventListener("keydown", handleKeyDown);

      if (reduceMotion) {
        setScanning(false);
        return () => window.removeEventListener("keydown", handleKeyDown);
      }
      setScanning(true);
      const t = setTimeout(() => setScanning(false), 2000);
      return () => {
        clearTimeout(t);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isScanModalOpen, mode, reduceMotion, recordScan, setScanModalOpen]);

  const data = scanData[mode];

  return (
    <AnimatePresence>
      {isScanModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center sm:p-4 overscroll-contain" role="dialog" aria-modal="true" aria-label="Profile Analysis">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setScanModalOpen(false)}
            className="fixed inset-0 bg-[#03040b]/88 backdrop-blur-md"
          />
          
          <motion.div
            initial={reduceMotion ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            className="relative z-10 w-full max-w-2xl max-h-[85dvh] sm:max-h-[90dvh] border border-white/15 rounded-t-3xl sm:rounded-2xl overflow-y-auto overscroll-contain shadow-[0_25px_80px_rgba(0,0,0,0.85)] bg-[#080b18] flex flex-col"
          >
            <div className="px-5 sm:px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5 sticky top-0 z-10 backdrop-blur-md">
              <div className="flex items-center gap-3 text-brand-cyan">
                <ScanFace className="w-5 h-5" />
                <span className="font-mono text-sm tracking-widest uppercase">Profile Analysis : {mode}</span>
              </div>
              <button 
                onClick={() => setScanModalOpen(false)}
                aria-label="Close Scan Modal"
                className="p-3 hover:bg-white/10 rounded-md transition-colors text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 sm:p-8 relative min-h-[300px] flex-1 overflow-y-auto">
              {scanning ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 border-2 border-brand-cyan border-t-transparent rounded-full mb-6 shadow-[0_0_15px_rgba(0,240,255,0.5)]"
                  />
                  <div className="font-mono text-brand-cyan text-sm tracking-widest animate-pulse">
                    ANALYZING DATA POINTS...
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <div>
                    <h3 className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4 text-brand-violet" /> System Verdict
                    </h3>
                    <p className="text-xl md:text-2xl font-display text-white leading-relaxed font-light">
                      "{data.summary}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-white/10">
                    <div>
                        <h3 className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Zap className="w-4 h-4 text-brand-amber" /> Top Strengths
                        </h3>
                        <ul className="space-y-3">
                          {data.strengths.map((str, i) => (
                            <motion.li 
                              initial={reduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: reduceMotion ? 0 : i * 0.1 }}
                              key={i} 
                              className="flex items-center gap-3 text-sm text-gray-300"
                            >
                              <CheckCircle2 className="w-4 h-4 text-brand-green" />
                              {str}
                            </motion.li>
                          ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                           <Briefcase className="w-4 h-4 text-brand-cyan" /> Best-Fit Roles
                        </h3>
                        <div className="flex flex-col gap-2">
                          {data.roles.map((role, i) => (
                            <motion.span 
                              initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: reduceMotion ? 0 : i * 0.1 + 0.3 }}
                              key={i} 
                              className="px-3 py-1.5 rounded bg-white/5 border border-white/10 text-sm text-gray-200"
                            >
                              {role}
                            </motion.span>
                          ))}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                           <Target className="w-4 h-4 text-brand-violet" /> Project Types
                        </h3>
                        <div className="flex flex-col gap-2">
                          {data.projectTypes.map((type, i) => (
                            <motion.span 
                              initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: reduceMotion ? 0 : i * 0.1 + 0.5 }}
                              key={i} 
                              className="px-3 py-1.5 rounded bg-brand-cyan/5 border border-brand-cyan/20 text-sm text-brand-cyan shadow-[0_0_10px_rgba(0,240,255,0.05)]"
                            >
                              {type}
                            </motion.span>
                          ))}
                        </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
