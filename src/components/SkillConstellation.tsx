import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Box, ChevronLeft, ChevronRight, Cpu, LayoutGrid } from "lucide-react";
import { skillsData } from "../data";
import type { Skill, SkillCategory } from "../types";
import { cn } from "../utils";
import { useAppState } from "../AppStateContext";
import { SkillVisual } from "./SkillVisuals";
import { SpotlightCard, type SpotlightAccent } from "./SpotlightCard";
import { hasWebGLSupport } from "../lib/webgl";
import { SkillNodeIcon, TechIcon } from "./TechIcon";

const SkillGalaxyCanvas = React.lazy(() =>
  import("./SkillGalaxyCanvas").then((m) => ({ default: m.SkillGalaxyCanvas }))
);

const CATEGORY_TABS: Array<{ id: "All" | SkillCategory; label: string }> = [
  { id: "All", label: "All Clusters" },
  { id: "AI / Development", label: "AI & Cloud" },
  { id: "Automation / Systems", label: "OTT & Security" },
  { id: "Multimedia / Design", label: "Design & 3D" },
  { id: "Marketing / Growth", label: "Growth" },
];

const CATEGORY_ACCENT: Record<SkillCategory, SpotlightAccent> = {
  "AI / Development": "cyan",
  "Automation / Systems": "violet",
  "Multimedia / Design": "gold",
  "Marketing / Growth": "emerald",
};

const CATEGORY_BAR_COLOR: Record<SkillCategory, string> = {
  "AI / Development": "from-brand-cyan to-blue-500",
  "Automation / Systems": "from-brand-violet to-fuchsia-400",
  "Multimedia / Design": "from-[#D4AF37] to-amber-300",
  "Marketing / Growth": "from-emerald-400 to-teal-300",
};

const CATEGORY_TEXT_CLASS: Record<SkillCategory, string> = {
  "AI / Development": "text-brand-cyan",
  "Automation / Systems": "text-brand-violet",
  "Multimedia / Design": "text-[#D4AF37]",
  "Marketing / Growth": "text-emerald-400",
};

function SkillCard({
  skill,
  activeSkill,
  setActiveSkill,
  highlighted,
}: {
  skill: Skill;
  activeSkill: Skill;
  setActiveSkill: (skill: Skill) => void;
  highlighted: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const { reduceMotion } = useAppState();
  const isActive = activeSkill.id === skill.id;
  const accent = CATEGORY_ACCENT[skill.category];

  return (
    <button
      type="button"
      onMouseEnter={() => {
        setHovered(true);
        setActiveSkill(skill);
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setActiveSkill(skill)}
      aria-pressed={isActive}
      className={cn(
        "w-full text-left cursor-pointer p-3 rounded-xl glass-panel transition-[border-color,background-color,box-shadow] duration-200 border flex items-center justify-between gap-3 relative overflow-hidden",
        isActive
          ? accent === "violet"
            ? "border-brand-violet bg-brand-violet/10 shadow-[0_0_20px_rgba(138,43,226,0.25)]"
            : accent === "gold"
            ? "border-[#D4AF37] bg-[#D4AF37]/10 shadow-[0_0_20px_rgba(212,175,55,0.22)]"
            : accent === "emerald"
            ? "border-emerald-400 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.22)]"
            : "border-brand-cyan bg-brand-cyan/10 shadow-[0_0_20px_rgba(0,240,255,0.25)]"
          : highlighted
          ? "border-brand-violet/45 hover:border-brand-violet/70"
          : "border-white/10 hover:border-white/25"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <SkillVisual id={skill.id} active={isActive} hovered={hovered || isActive} />
        <div className="min-w-0">
          <div className="font-medium text-sm text-white truncate">{skill.name}</div>
          <div className="text-[11px] font-mono text-gray-400 tabular-nums mt-0.5 flex items-center gap-2">
            <span className={CATEGORY_TEXT_CLASS[skill.category]}>{skill.level}%</span>
            <span>·</span>
            <span className="truncate">{skill.tierLabel || skill.category}</span>
          </div>
        </div>
      </div>

      {!reduceMotion && isActive && (
        <span
          aria-hidden="true"
          className={cn(
            "w-2 h-2 rounded-full shrink-0",
            accent === "violet"
              ? "bg-brand-violet shadow-[0_0_8px_#8a2be2]"
              : accent === "gold"
              ? "bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]"
              : accent === "emerald"
              ? "bg-emerald-400 shadow-[0_0_8px_#10b981]"
              : "bg-brand-cyan shadow-[0_0_8px_#00f0ff]"
          )}
        />
      )}
    </button>
  );
}

export function SkillConstellation() {
  const defaultSkill = useMemo(
    () => skillsData.find((s) => s.id === "s3") || skillsData[0],
    []
  );
  const [activeSkill, setActiveSkill] = useState<Skill>(defaultSkill);
  const [activeCategory, setActiveCategory] = useState<"All" | SkillCategory>("All");
  const [canWebGL, setCanWebGL] = useState(false);
  const [viewMode, setViewMode] = useState<"galaxy" | "grid">("galaxy");
  const { mode, reduceMotion, setCaseStudyTopic, setCaseStudyOpen } = useAppState();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const supported = hasWebGLSupport();
    setCanWebGL(supported);
    if (!supported) setViewMode("grid");
  }, []);

  const visibleSkills = useMemo(
    () =>
      activeCategory === "All"
        ? skillsData
        : skillsData.filter((s) => s.category === activeCategory),
    [activeCategory]
  );

  // Keep activeSkill aligned inside selected category when switching tabs
  useEffect(() => {
    if (!visibleSkills.some((s) => s.id === activeSkill.id) && visibleSkills.length > 0) {
      setActiveSkill(visibleSkills[0]);
    }
  }, [visibleSkills, activeSkill.id]);

  const isHighlighted = (category: SkillCategory) => {
    if (mode === "founder") return category === "AI / Development" || category === "Automation / Systems";
    if (mode === "recruiter") return category === "AI / Development" || category === "Automation / Systems";
    if (mode === "creative") return category === "Multimedia / Design" || category === "Marketing / Growth";
    return false;
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % CATEGORY_TABS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + CATEGORY_TABS.length) % CATEGORY_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = CATEGORY_TABS.length - 1;
    else return;

    e.preventDefault();
    setActiveCategory(CATEGORY_TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  const stepSkill = (delta: number) => {
    const list = visibleSkills.length > 0 ? visibleSkills : skillsData;
    const currentIdx = Math.max(0, list.findIndex((s) => s.id === activeSkill.id));
    const nextIdx = (currentIdx + delta + list.length) % list.length;
    setActiveSkill(list[nextIdx]);
  };

  const show3DGalaxy = viewMode === "galaxy" && canWebGL && !reduceMotion;
  const activeAccent = CATEGORY_ACCENT[activeSkill.category];

  return (
    <section
      id="skills"
      className="relative py-28 sm:py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <div className="font-mono text-xs tracking-widest text-brand-cyan uppercase mb-2">
              Spatial Competency Matrix
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Skill <span className="text-gradient-cyan">Constellation</span>
            </h2>
            <p className="text-gray-400 font-sans text-sm sm:text-base max-w-xl mt-2">
              Orbit the interactive 3D capability galaxy or filter by discipline to inspect production stacks, proficiency telemetry, and shipped systems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle: 3D Galaxy vs Matrix Grid */}
            {canWebGL && !reduceMotion && (
              <div className="flex items-center p-1 rounded-xl glass-panel border border-white/10">
                <button
                  type="button"
                  onClick={() => setViewMode("galaxy")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer",
                    viewMode === "galaxy"
                      ? "bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/30"
                      : "text-gray-400 hover:text-white border border-transparent"
                  )}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>3D Galaxy</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors cursor-pointer",
                    viewMode === "grid"
                      ? "bg-white/15 text-white border border-white/20"
                      : "text-gray-400 hover:text-white border border-transparent"
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Matrix Grid</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Accessible Category Filter Tablist (single-row scroll + underline indicator per WCAG 1.4.1) */}
        <div
          role="tablist"
          aria-label="Filter skills by domain"
          className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2 mb-8 border-b border-white/10"
        >
          {CATEGORY_TABS.map((tab, idx) => {
            const selected = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveCategory(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={cn(
                  "relative shrink-0 px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer border-b-2",
                  selected
                    ? "text-brand-cyan border-brand-cyan font-semibold"
                    : "text-gray-400 hover:text-white border-transparent"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 columns: Interactive 3D WebGL Galaxy OR Matrix Grid + Accessible Pill Strip */}
          <div className="lg:col-span-7 space-y-4">
            {show3DGalaxy && (
              <Suspense
                fallback={
                  <div className="w-full h-[360px] sm:h-[430px] rounded-2xl glass-panel border border-white/10 flex items-center justify-center font-mono text-xs text-gray-400">
                    Initializing WebGL 3D Constellation...
                  </div>
                }
              >
                <SkillGalaxyCanvas
                  skills={skillsData}
                  activeSkillId={activeSkill.id}
                  activeCategory={activeCategory}
                  onSelectSkill={(skill) => setActiveSkill(skill)}
                  reduceMotion={reduceMotion}
                />
              </Suspense>
            )}

            {/* Accessible DOM Skill Selector: full cards in Grid mode, compact selector pills under 3D Galaxy */}
            {show3DGalaxy ? (
              <div className="flex flex-wrap gap-2" aria-label="Skill quick nodes">
                {visibleSkills.map((skill) => {
                  const isActive = skill.id === activeSkill.id;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => setActiveSkill(skill)}
                      aria-pressed={isActive}
                      className={cn(
                        "px-3 py-1.5 rounded-lg font-mono text-xs border transition-colors cursor-pointer flex items-center gap-2",
                        isActive
                          ? "bg-brand-cyan/15 border-brand-cyan/50 text-white"
                          : "bg-white/5 border-white/10 text-gray-300 hover:border-white/25 hover:text-white"
                      )}
                    >
                      <SkillNodeIcon id={skill.id} className="w-3.5 h-3.5 shrink-0" />
                      <span className={cn("font-semibold tabular-nums", CATEGORY_TEXT_CLASS[skill.category])}>
                        {skill.level}%
                      </span>
                      <span>{skill.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {visibleSkills.map((skill) => (
                  <SkillCard
                    key={skill.id}
                    skill={skill}
                    activeSkill={activeSkill}
                    setActiveSkill={setActiveSkill}
                    highlighted={isHighlighted(skill.category)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right 5 columns: Telemetry & Stack Inspector Card */}
          <div className="lg:col-span-5">
            <SpotlightCard accent={activeAccent} highlighted className="p-6 sm:p-8 min-h-[380px]">
              <motion.div
                key={activeSkill.id}
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="flex flex-col h-full justify-between space-y-6"
              >
                <div>
                  {/* Top row: SkillVisual + Category + Stepper */}
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-3.5">
                      <SkillVisual id={activeSkill.id} active hovered />
                      <div>
                        <div className={cn("text-[11px] font-mono tracking-widest uppercase", CATEGORY_TEXT_CLASS[activeSkill.category])}>
                          {activeSkill.category}
                        </div>
                        <div className="text-xs font-mono text-gray-400">
                          {activeSkill.tierLabel || "Core Discipline"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => stepSkill(-1)}
                        aria-label="Previous skill node"
                        className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepSkill(1)}
                        aria-label="Next skill node"
                        className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:border-brand-cyan/40 transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display text-2xl font-bold text-white mb-3">
                    {activeSkill.name}
                  </h3>

                  {/* Live Proficiency Telemetry Meter (uses real `skill.level` from data.tsx) */}
                  <div className="mb-5 p-3 rounded-xl bg-black/45 border border-white/10">
                    <div className="flex items-center justify-between text-xs font-mono mb-2">
                      <span className="text-gray-400 uppercase tracking-wider">Production Depth</span>
                      <span className={cn("font-bold tabular-nums", CATEGORY_TEXT_CLASS[activeSkill.category])}>
                        {activeSkill.level}% / 100
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full bg-gradient-to-r transition-transform duration-300 origin-left",
                          CATEGORY_BAR_COLOR[activeSkill.category]
                        )}
                        style={{ transform: `scaleX(${activeSkill.level / 100})` }}
                      />
                    </div>
                  </div>

                  <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
                    {activeSkill.description}
                  </p>

                  <div>
                    <div className="text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-2.5">
                      Core Stack &amp; Production Tooling
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeSkill.tools.map((tool) => (
                        <span
                          key={tool}
                          className="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1.5 bg-white/5 rounded-md border border-white/10 text-gray-200"
                        >
                          <TechIcon name={tool} className="w-3.5 h-3.5" />
                          <span>{tool}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Deep Link CTA */}
                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  {activeSkill.relatedTopic ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCaseStudyTopic(activeSkill.relatedTopic!);
                        setCaseStudyOpen(true);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-cyan/10 hover:bg-brand-cyan/20 border border-brand-cyan/30 text-brand-cyan text-xs font-mono transition-colors cursor-pointer"
                    >
                      <Cpu className="w-3.5 h-3.5" />
                      <span>Open Live Architecture Blueprint</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        document.getElementById("projects")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" })
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-mono transition-colors cursor-pointer"
                    >
                      <span>View Featured Systems</span>
                    </button>
                  )}

                  <span className="text-[11px] font-mono text-gray-400 tabular-nums">
                    Node {skillsData.findIndex((s) => s.id === activeSkill.id) + 1} / {skillsData.length}
                  </span>
                </div>
              </motion.div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
}
