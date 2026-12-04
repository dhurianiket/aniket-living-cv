import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Cpu } from "lucide-react";
import { projectsData } from "../data";
import { useAppState, type ViewMode } from "../AppStateContext";
import { cn } from "../utils";

const FAST_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function getCategoryPriority(category: string, mode: ViewMode): number {
  if (mode === "recruiter") {
    if (category === "Full-Stack AI") return 0;
    if (category === "Full-Stack Media") return 1;
    if (category === "Systems") return 2;
    if (category === "Growth") return 3;
    return 4;
  }
  if (mode === "founder") {
    if (category === "Full-Stack AI") return 0;
    if (category === "Full-Stack Media") return 1;
    if (category === "Systems") return 2;
    return 3;
  }
  if (mode === "creative") {
    if (category === "Full-Stack Media") return 0;
    if (category === "Creative") return 1;
    if (category === "Full-Stack AI") return 2;
    if (category === "Growth") return 3;
    return 4;
  }
  return 0;
}

export function FeaturedProjects() {
  const { mode, reduceMotion, setCaseStudyOpen, setCaseStudyTopic } = useAppState();

  const sortedProjects =
    mode === "default"
      ? projectsData
      : [...projectsData].sort(
          (a, b) => getCategoryPriority(a.category, mode) - getCategoryPriority(b.category, mode)
        );

  return (
    <section
      id="projects"
      className="relative py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4, ease: FAST_EASE }}
          className="mb-16 will-change-[transform,opacity] transform-gpu"
        >
          <h2 className="font-display text-4xl font-bold mb-4 tracking-tight">
            Featured <span className="text-gradient-cyan">Systems</span>
          </h2>
          <p className="text-gray-400 font-mono text-sm max-w-xl">
            Production platforms, clinical multi-agent AI, zero-trust OTT streaming, and edge travel systems shipped from 0 to 1.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <AnimatePresence initial={false}>
            {sortedProjects.map((project, index) => (
              <motion.div
                key={project.id}
                layout={reduceMotion ? false : "position"}
                initial={
                  reduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 20 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }}
                transition={{
                  duration: 0.4,
                  delay: reduceMotion ? 0 : (index % 2) * 0.06,
                  ease: FAST_EASE,
                }}
                className={cn(
                  "glass-panel p-8 rounded-2xl group hover:border-brand-cyan/30 transition-[border-color,box-shadow] duration-200 relative overflow-hidden will-change-[transform,opacity] transform-gpu",
                  index === 0 && mode !== "default" ? "border-brand-cyan/50 shadow-[0_0_30px_rgba(0,240,255,0.1)]" : ""
                )}
              >
                {/* Subtle background glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-brand-cyan/0 via-transparent to-brand-violet/0 group-hover:from-brand-cyan/5 group-hover:to-brand-violet/5 transition-colors duration-300" />

                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6 gap-4">
                    <div>
                      <span className="font-mono text-xs tracking-widest text-brand-cyan uppercase bg-brand-cyan/5 px-2 py-1 rounded inline-block mb-3">
                        {project.category}
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-white group-hover:text-brand-cyan transition-colors duration-200">
                        {project.title}
                      </h3>
                    </div>
                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.title} live website`}
                        className="p-3 rounded-full bg-white/5 hover:bg-brand-cyan hover:text-black transition-colors duration-200 shrink-0"
                      >
                        <ArrowUpRight className="w-5 h-5" />
                      </a>
                    )}
                  </div>

                  <div className="space-y-4 mb-8 flex-grow">
                    <div>
                      <h4 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Problem</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{project.problem}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Solution</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{project.solution}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Impact</h4>
                      <p className="text-white text-sm font-medium">{project.result}</p>
                    </div>
                    {project.id === "p1" && (
                      <button
                        onClick={() => {
                          setCaseStudyTopic("aegis");
                          setCaseStudyOpen(true);
                        }}
                        className="mt-4 px-4 py-2 bg-brand-violet/10 hover:bg-brand-violet/20 border border-brand-violet/35 hover:border-brand-cyan/50 text-brand-cyan rounded-lg text-xs font-mono self-start flex items-center gap-1.5 transition-colors duration-200 shadow-[0_0_15px_rgba(138,43,226,0.1)] cursor-pointer"
                      >
                        <Cpu className="w-3.5 h-3.5 text-brand-cyan" /> Aegis v2.1 Blueprint &amp; Agent Playbook
                      </button>
                    )}
                    {project.id === "p0" && (
                      <button
                        onClick={() => {
                          setCaseStudyTopic("deoyani");
                          setCaseStudyOpen(true);
                        }}
                        className="mt-4 px-4 py-2 bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/35 hover:border-brand-cyan/60 text-brand-cyan rounded-lg text-xs font-mono self-start flex items-center gap-1.5 transition-colors duration-200 shadow-[0_0_15px_rgba(0,240,255,0.15)] cursor-pointer"
                      >
                        <Cpu className="w-3.5 h-3.5 text-brand-cyan" /> OTT Architecture &amp; DRM Blueprint
                      </button>
                    )}
                    {project.id === "p6" && (
                      <button
                        onClick={() => {
                          setCaseStudyTopic("anamika");
                          setCaseStudyOpen(true);
                        }}
                        className="mt-4 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 hover:border-emerald-400/60 text-emerald-400 rounded-lg text-xs font-mono self-start flex items-center gap-1.5 transition-colors duration-200 shadow-[0_0_15px_rgba(16,185,129,0.12)] cursor-pointer"
                      >
                        <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Edge AI Travel Architecture
                      </button>
                    )}
                  </div>

                  <div className="pt-6 border-t border-white/10 flex flex-wrap gap-2 mt-auto">
                    {project.tools.map((tool) => (
                      <span key={tool} className="text-xs font-mono px-2 py-1 bg-black/50 text-gray-400 rounded">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
