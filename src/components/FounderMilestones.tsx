import React from 'react';
import { motion } from 'motion/react';
import { useAppState } from '../AppStateContext';
import { cn } from '../utils';
import { ShieldCheck } from 'lucide-react';
import { SiGooglecloud, SiNvidia } from 'react-icons/si';
import { FaAws } from 'react-icons/fa';
import { VscAzure } from 'react-icons/vsc';
import { SpotlightCard, type SpotlightAccent } from './SpotlightCard';

const CloudBadge = ({ children, glowColor }: { children: React.ReactNode; glowColor: string }) => (
  <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
    <div className={cn("absolute inset-0 blur-xl opacity-30 rounded-full", glowColor)} />

    <svg viewBox="0 0 56 44" className={cn("absolute inset-0 w-14 h-14 drop-shadow-[0_0_4px_currentColor]", glowColor.replace('bg-', 'text-'))} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 37C10.4772 37 6 32.5228 6 27C6 22.0624 9.57655 17.9622 14.2883 17.1517C15.8659 10.4716 21.849 5.5 29 5.5C36.4673 5.5 42.6644 10.7483 44.0203 17.6521C48.3371 18.667 51.5 22.5694 51.5 27.25C51.5 32.6348 47.1348 37 41.75 37H16Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M29 6C23 6 18 10 16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    </svg>
    <div className="z-10 flex items-center justify-center text-white pt-1">
      {children}
    </div>
  </div>
);

export function FounderMilestones() {
  const { reduceMotion, mode, setCaseStudyTopic, setCaseStudyOpen } = useAppState();

  const milestones: Array<{
    id: string;
    title: string;
    desc: string;
    glowColor: string;
    accent: SpotlightAccent;
    icon: React.ReactNode;
  }> = [
    {
      id: "nvidia",
      title: "NVIDIA Inception",
      desc: "Approved Member · Nov 2026",
      glowColor: "bg-emerald-400",
      accent: "emerald",
      icon: (
        // @ts-ignore - React 19 SVGAttributes typing issue
        <SiNvidia className="w-[1.5rem] h-[1.5rem] fill-current translate-y-[2px]" />
      ),
    },
    {
      id: "google",
      title: "Google for Startups",
      desc: "Cloud Program Approved · Nov 2026",
      glowColor: "bg-blue-400",
      accent: "cyan",
      icon: (
        // @ts-ignore - React 19 SVGAttributes typing issue
        <SiGooglecloud className="w-[1.35rem] h-[1.35rem] fill-current translate-y-[2px]" />
      ),
    },
    {
      id: "aws",
      title: "AWS Activate",
      desc: "Approved Credits · Jun 2026",
      glowColor: "bg-orange-400",
      accent: "gold",
      icon: (
        // @ts-ignore - React 19 SVGAttributes typing issue
        <FaAws className="w-[1.65rem] h-[1.65rem] fill-current translate-y-[2px]" />
      ),
    },
    {
      id: "azure",
      title: "Microsoft Azure",
      desc: "Startup Ecosystem Support",
      glowColor: "bg-cyan-400",
      accent: "violet",
      icon: (
        // @ts-ignore - React 19 SVGAttributes typing issue
        <VscAzure className="w-[1.2rem] h-[1.2rem] fill-current translate-y-[2px]" />
      ),
    },
  ];

  return (
    <section className="py-20 relative max-w-6xl mx-auto px-4 sm:px-6 w-full z-10" id="milestones">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/20 to-transparent" />

      <motion.div
        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      >
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start lg:items-center">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-2 text-brand-cyan mb-2">
              <ShieldCheck className="w-5 h-5 opacity-85" />
              <span className="font-mono text-xs tracking-widest uppercase">Verified Founder Milestones</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Backed by Global AI &amp; Multi-Cloud Startup Programs
            </h2>

            <p className="text-gray-300 leading-relaxed font-sans text-sm sm:text-base max-w-xl">
              Scaling <strong className="text-white">Aegis Health AI</strong> and multi-cloud AI products with official startup membership and cloud backing from the <strong className="text-emerald-400">NVIDIA Inception Program</strong>, <strong className="text-blue-400">Google for Startups Cloud Program</strong>, <strong className="text-orange-400">AWS Activate</strong>, and <strong className="text-brand-cyan">Microsoft Azure</strong>.
            </p>
          </div>

          <div className="w-full lg:w-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
            {milestones.map((milestone, idx) => (
              <motion.div
                key={milestone.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.32, delay: reduceMotion ? 0 : 0.05 * idx, ease: [0.23, 1, 0.32, 1] }}
              >
                <SpotlightCard
                  accent={milestone.accent}
                  highlighted={mode === "founder"}
                  onClick={() => {
                    setCaseStudyTopic("aegis");
                    setCaseStudyOpen(true);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCaseStudyTopic("aegis");
                      setCaseStudyOpen(true);
                    }
                  }}
                  aria-label={`${milestone.title} — Inspect Aegis Health AI Blueprint`}
                  className="p-4 rounded-xl min-w-[240px] cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <CloudBadge glowColor={milestone.glowColor}>
                      {milestone.icon}
                    </CloudBadge>
                    <div>
                      <h3 className="text-sm font-semibold text-white group-hover:text-brand-cyan transition-colors">
                        {milestone.title}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", milestone.glowColor)} />
                        <p className="text-[11px] text-gray-300 font-mono">{milestone.desc}</p>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
