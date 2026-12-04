import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Code2, HeartPulse, LayoutTemplate, Workflow, Clapperboard, MessageSquare } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useAppState, type ViewMode } from "../AppStateContext";
import { SpotlightCard, type SpotlightAccent } from "./SpotlightCard";
import { TechIcon } from "./TechIcon";

const WHATSAPP_HIRE_URL =
  "https://wa.me/919969330257?text=Hi%20Aniket%2C%20I%20would%20like%20to%20discuss%20a%20project%20or%20role%20with%20you.";

function getOfferingPriority(id: string, mode: ViewMode): number {
  if (mode === "founder") {
    if (id === "ai") return 0;
    if (id === "health") return 1;
    if (id === "dashboards") return 2;
    if (id === "automation") return 3;
    return 4;
  }
  if (mode === "recruiter") {
    if (id === "dashboards") return 0;
    if (id === "ai") return 1;
    if (id === "health") return 2;
    if (id === "automation") return 3;
    return 4;
  }
  if (mode === "creative") {
    if (id === "creative") return 0;
    if (id === "automation") return 1;
    if (id === "ai") return 2;
    if (id === "dashboards") return 3;
    return 4;
  }
  return 0;
}

interface OfferingItem {
  id: string;
  title: string;
  topic: string;
  desc: string;
  accent: SpotlightAccent;
  stack: string[];
  icon: React.ReactNode;
}

export function HireMe() {
  const { mode, reduceMotion } = useAppState();

  const offerings: OfferingItem[] = [
    {
      id: "ai",
      title: "Full-Stack AI Product",
      topic: "Full-Stack AI Product",
      desc: "End-to-end zero-leak architecture (React, Cloudflare Workers, Firebase) orchestrated with Gemini, Claude & NVIDIA NIM.",
      accent: "cyan",
      stack: ["React", "Cloudflare", "Gemini"],
      icon: <Code2 className="w-5 h-5 text-brand-cyan" />,
    },
    {
      id: "health",
      title: "Health Tech MVP",
      topic: "Health Tech MVP",
      desc: "Secure, DPDP-aligned diagnostic pipelines, SBAR clinical triage, and patient dashboards built on Aegis Health AI patterns.",
      accent: "violet",
      stack: ["Google Cloud", "NVIDIA NIM", "Firebase"],
      icon: <HeartPulse className="w-5 h-5 text-brand-violet" />,
    },
    {
      id: "dashboards",
      title: "OTT & DRM Systems",
      topic: "OTT & DRM Architecture",
      desc: "Direct-to-consumer streaming platforms with Multi-DRM (Widevine/FairPlay), HMAC-signed tokens, and Razorpay TVOD.",
      accent: "gold",
      stack: ["Multi-DRM", "Razorpay", "TypeScript"],
      icon: <LayoutTemplate className="w-5 h-5 text-[#D4AF37]" />,
    },
    {
      id: "automation",
      title: "Workflow & Edge Automation",
      topic: "General Inquiry",
      desc: "Autonomous multi-agent routing, offline-first SQLite sync, and edge APIs that eliminate repetitive operational bottlenecks.",
      accent: "emerald",
      stack: ["Cloudflare", "AWS", "SQLite"],
      icon: <Workflow className="w-5 h-5 text-emerald-400" />,
    },
    {
      id: "creative",
      title: "Creative & 4K Post-Production",
      topic: "Creative & Video Production",
      desc: "Theatrical 4K DaVinci Resolve color grading, motion graphics, Blender 3D assets, and launch storytelling.",
      accent: "gold",
      stack: ["DaVinci", "Blender 3D", "YouTube"],
      icon: <Clapperboard className="w-5 h-5 text-[#D4AF37]" />,
    },
  ];

  const sortedOfferings =
    mode === "default"
      ? offerings
      : offerings.toSorted(
          (a, b) => getOfferingPriority(a.id, mode) - getOfferingPriority(b.id, mode)
        );

  const openContactWithTopic = (topic: string) => {
    window.dispatchEvent(new CustomEvent("aniket:select-inquiry", { detail: { topic } }));
    document.getElementById("contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <section
      id="hire"
      className="relative py-28 sm:py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5 bg-gradient-to-b from-transparent to-brand-cyan/5"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <div className="font-mono text-xs tracking-widest text-brand-cyan uppercase mb-2">
            Collaboration &amp; Consulting
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Project <span className="text-gradient-cyan">Intake</span>
          </h2>
          <p className="text-gray-300 font-sans text-sm sm:text-base max-w-2xl mx-auto">
            Ready to build something high-impact? Select a track below to pre-configure your inquiry — or jump straight into a WhatsApp chat.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence initial={false}>
            {sortedOfferings.map((offering, idx) => (
              <motion.div
                key={offering.id}
                layout={reduceMotion ? false : "position"}
                initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.4,
                  delay: reduceMotion ? 0 : (idx % 3) * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard
                  accent={offering.accent}
                  highlighted={idx === 0 && mode !== "default"}
                  role="button"
                  tabIndex={0}
                  onClick={() => openContactWithTopic(offering.topic)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openContactWithTopic(offering.topic);
                    }
                  }}
                  className="p-6 h-full group cursor-pointer flex flex-col"
                >
                  <div className="mb-4 p-3 bg-white/5 border border-white/10 rounded-xl w-fit group-hover:scale-105 transition-transform transform-gpu">
                    {offering.icon}
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2 text-white group-hover:text-brand-cyan transition-colors">
                    {offering.title}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed mb-5 flex-grow">
                    {offering.desc}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {offering.stack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/50 border border-white/10 text-[10px] font-mono text-gray-300"
                      >
                        <TechIcon name={tech} className="w-3 h-3" />
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center text-xs font-mono text-brand-cyan uppercase tracking-wider gap-2 opacity-80 group-hover:opacity-100 transition-opacity mt-auto">
                    <span>Select Track</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Custom Inquiry + Instant WhatsApp Card */}
          <motion.div
            layout={reduceMotion ? false : "position"}
            initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="p-6 rounded-2xl border border-dashed border-emerald-400/35 bg-gradient-to-b from-emerald-500/[0.06] to-transparent flex flex-col items-center justify-center text-center gap-4"
          >
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/35">
              {/* @ts-ignore */}
              <FaWhatsapp className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-white mb-1">Something Else?</h3>
              <p className="text-sm text-gray-300">
                Let&apos;s discuss your unique requirements directly.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full pt-1">
              <a
                href={WHATSAPP_HIRE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
              >
                {/* @ts-ignore */}
                <FaWhatsapp className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => openContactWithTopic("General Inquiry")}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-black text-xs font-mono font-bold uppercase tracking-wider rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Contact Form</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
