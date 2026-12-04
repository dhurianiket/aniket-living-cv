import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, Cpu, Play } from "lucide-react";
import { projectsData } from "../data";
import { useAppState, type ViewMode } from "../AppStateContext";
import { cn } from "../utils";
import { SpotlightCard } from "./SpotlightCard";
import { ProjectMiniSandbox } from "./ProjectMiniSandbox";
import { TechIcon } from "./TechIcon";

const FAST_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

const PROJECT_FILTERS = [
  { id: "All", label: "All Systems" },
  { id: "Full-Stack AI", label: "AI & Cloud" },
  { id: "Full-Stack Media", label: "OTT Media" },
  { id: "Systems & Growth", label: "Systems, 3D & Growth" },
] as const;

type ProjectFilterId = (typeof PROJECT_FILTERS)[number]["id"];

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
  const [filter, setFilter] = useState<ProjectFilterId>("All");
  const [openSandboxIds, setOpenSandboxIds] = useState<Record<string, boolean>>({ p1: true });
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleSandbox = (id: string) => {
    setOpenSandboxIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sortedProjects = useMemo(() => {
    const ordered =
      mode === "default"
        ? projectsData
        : projectsData.toSorted(
            (a, b) => getCategoryPriority(a.category, mode) - getCategoryPriority(b.category, mode)
          );

    if (filter === "All") return ordered;
    if (filter === "Systems & Growth") {
      return ordered.filter(
        (p) => p.category === "Systems" || p.category === "Creative" || p.category === "Growth"
      );
    }
    return ordered.filter((p) => p.category === filter);
  }, [filter, mode]);

  const handleFilterKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % PROJECT_FILTERS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + PROJECT_FILTERS.length) % PROJECT_FILTERS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = PROJECT_FILTERS.length - 1;
    else return;

    e.preventDefault();
    setFilter(PROJECT_FILTERS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="projects"
      className="relative py-28 sm:py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <motion.div
            initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.35, ease: FAST_EASE }}
          >
            <div className="font-mono text-xs tracking-widest text-brand-cyan uppercase mb-2">
              Shipped Production Portfolio
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3 tracking-tight">
              Featured <span className="text-gradient-cyan">Systems</span>
            </h2>
            <p className="text-gray-400 font-sans text-sm sm:text-base max-w-xl">
              Production platforms with interactive micro-sandboxes right inside each card — test SBAR clinical triage, OTT DRM token minting, INR/GST estimation, and offline SQLite sync live.
            </p>
          </motion.div>

          {/* Accessible Category Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 border-b border-white/10"
          >
            {PROJECT_FILTERS.map((f, idx) => {
              const selected = filter === f.id;
              return (
                <button
                  key={f.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setFilter(f.id)}
                  onKeyDown={(e) => handleFilterKeyDown(e, idx)}
                  className={cn(
                    "shrink-0 px-3 py-2 font-mono text-xs uppercase tracking-wider border-b-2 transition-colors cursor-pointer",
                    selected
                      ? "text-brand-cyan border-brand-cyan font-semibold"
                      : "text-gray-400 hover:text-white border-transparent"
                  )}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <AnimatePresence initial={false}>
            {sortedProjects.map((project, index) => {
              const accent = project.accent || "cyan";
              const isSandboxOpen = Boolean(openSandboxIds[project.id]);
              return (
                <motion.div
                  key={project.id}
                  layout={reduceMotion ? false : "position"}
                  initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: reduceMotion ? 0 : (index % 2) * 0.05,
                    ease: FAST_EASE,
                  }}
                >
                  <SpotlightCard
                    accent={accent}
                    highlighted={index === 0 && mode !== "default"}
                    className="p-6 sm:p-8 h-full group"
                  >
                    <div className="flex flex-col h-full">
                      <div className="flex justify-between items-start mb-5 gap-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] tracking-widest text-brand-cyan uppercase bg-brand-cyan/10 px-2 py-0.5 rounded border border-brand-cyan/20">
                              {project.category}
                            </span>
                            {project.metricBadge && (
                              <span className="font-mono text-[11px] text-gray-300 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                                {project.metricBadge}
                              </span>
                            )}
                          </div>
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
                            className="p-3 rounded-full bg-white/5 hover:bg-brand-cyan hover:text-black transition-colors duration-200 shrink-0 border border-white/10"
                          >
                            <ArrowUpRight className="w-5 h-5" />
                          </a>
                        )}
                      </div>

                      <div className="space-y-3.5 mb-5 flex-grow">
                        <div>
                          <h4 className="text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                            Problem
                          </h4>
                          <p className="text-gray-300 text-sm leading-relaxed">{project.problem}</p>
                        </div>
                        <div>
                          <h4 className="text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                            Solution
                          </h4>
                          <p className="text-gray-300 text-sm leading-relaxed">{project.solution}</p>
                        </div>
                        <div>
                          <h4 className="text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">
                            Impact
                          </h4>
                          <p className="text-white text-sm font-medium leading-relaxed">{project.result}</p>
                        </div>

                        {/* Interactive Sandbox & Blueprint Actions */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => toggleSandbox(project.id)}
                            aria-expanded={isSandboxOpen}
                            className="px-3.5 py-2 rounded-lg text-xs font-mono flex items-center gap-1.5 border border-white/15 bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 text-brand-cyan" />
                            <span>{isSandboxOpen ? "Hide Interactive Demo" : "Try Interactive Demo"}</span>
                          </button>

                          {project.relatedTopic && (
                            <button
                              type="button"
                              onClick={() => {
                                setCaseStudyTopic(project.relatedTopic!);
                                setCaseStudyOpen(true);
                              }}
                              className={cn(
                                "px-3.5 py-2 rounded-lg text-xs font-mono flex items-center gap-1.5 border transition-colors cursor-pointer",
                                project.relatedTopic === "anamika"
                                  ? "bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/35 text-emerald-300"
                                  : project.relatedTopic === "deoyani"
                                  ? "bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border-[#D4AF37]/35 text-[#D4AF37]"
                                  : "bg-brand-violet/10 hover:bg-brand-violet/20 border-brand-violet/35 text-brand-cyan"
                              )}
                            >
                              <Cpu className="w-3.5 h-3.5" />
                              <span>Architecture Blueprint</span>
                            </button>
                          )}
                        </div>

                        {isSandboxOpen && <ProjectMiniSandbox projectId={project.id} />}
                      </div>

                      <div className="pt-5 border-t border-white/10 flex flex-wrap gap-2 mt-auto">
                        {project.tools.map((tool) => (
                          <span
                            key={tool}
                            className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 bg-black/50 text-gray-200 rounded-md border border-white/10"
                          >
                            <TechIcon name={tool} className="w-3.5 h-3.5" />
                            <span>{tool}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
