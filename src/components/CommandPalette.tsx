import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Briefcase,
  Compass,
  Cpu,
  Download,
  FileText,
  Layers,
  Mail,
  Palette,
  Rocket,
  ScanFace,
  Search,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { useAppState } from "../AppStateContext";
import { cn } from "../utils";
import { FaWhatsapp } from "react-icons/fa";

interface CommandItem {
  id: string;
  group: "Actions" | "Projects & Blueprints" | "Sections" | "Persona Modes";
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

/**
 * Global ⌘K / Ctrl+K Spotlight Command Palette built on the native `<dialog>` element
 * (`showModal()`, top-layer, `::backdrop`, automatic focus restore, Esc close, and
 * pointer-outside light-dismiss fallback for browsers lacking `closedby="any"`).
 * Opens and closes instantaneously for keyboard-shortcut responsiveness.
 */
export function CommandPalette() {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    setMode,
    setMiniBrainOpen,
    setScanModalOpen,
    setCaseStudyTopic,
    setCaseStudyOpen,
    reduceMotion,
    setReduceMotion,
  } = useAppState();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pressedOutsideRef = useRef(false);

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollToSection = (id: string) => {
    setCommandPaletteOpen(false);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }, 10);
  };

  const items: CommandItem[] = useMemo(
    () => [
      {
        id: "act-minibrain",
        group: "Actions",
        label: "Open Obsidian Mini Brain AI Terminal",
        hint: "Zero-leak Edge Gemini",
        icon: <Terminal className="w-4 h-4 text-brand-cyan" />,
        run: () => {
          setCommandPaletteOpen(false);
          setMiniBrainOpen(true);
        },
      },
      {
        id: "act-scan",
        group: "Actions",
        label: "Run AI Profile Compatibility Scan",
        hint: "Telemetry match",
        icon: <ScanFace className="w-4 h-4 text-brand-violet" />,
        run: () => {
          setCommandPaletteOpen(false);
          setScanModalOpen(true);
        },
      },
      {
        id: "act-whatsapp",
        group: "Actions",
        label: "Chat Directly on WhatsApp (+91 99693 30257)",
        hint: "WhatsApp",
        // @ts-ignore
        icon: <FaWhatsapp className="w-4 h-4 text-emerald-400" />,
        run: () => {
          setCommandPaletteOpen(false);
          window.open(
            "https://wa.me/919969330257?text=Hi%20Aniket%2C%20I%20visited%20your%20Living%20CV%20and%20would%20love%20to%20connect.",
            "_blank",
            "noopener,noreferrer"
          );
        },
      },
      {
        id: "act-resume",
        group: "Actions",
        label: "Download Executive Resume (2-Page PDF)",
        hint: "PDF",
        icon: <Download className="w-4 h-4 text-[#D4AF37]" />,
        run: () => {
          setCommandPaletteOpen(false);
          window.open("/Aniket_Dhuri_Executive_Resume.pdf", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-motion",
        group: "Actions",
        label: reduceMotion ? "Enable 3D & Animations" : "Enable Reduced Motion Mode",
        hint: "Accessibility",
        icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
        run: () => {
          setReduceMotion(!reduceMotion);
          setCommandPaletteOpen(false);
        },
      },
      {
        id: "proj-aegis",
        group: "Projects & Blueprints",
        label: "Aegis Health AI v2.1 — Clinical Protocol Blueprint",
        hint: "NVIDIA · Google · AWS",
        icon: <Cpu className="w-4 h-4 text-brand-cyan" />,
        run: () => {
          setCommandPaletteOpen(false);
          setCaseStudyTopic("aegis");
          setCaseStudyOpen(true);
        },
      },
      {
        id: "proj-deoyani",
        group: "Projects & Blueprints",
        label: "Deoyani Movies OTT — Multi-DRM & TVOD Blueprint",
        hint: "Widevine / FairPlay",
        icon: <Layers className="w-4 h-4 text-[#D4AF37]" />,
        run: () => {
          setCommandPaletteOpen(false);
          setCaseStudyTopic("deoyani");
          setCaseStudyOpen(true);
        },
      },
      {
        id: "proj-anamika",
        group: "Projects & Blueprints",
        label: "Anamika Tours — Multilingual Edge AI Architecture",
        hint: "MapLibre · Blender 3D",
        icon: <Compass className="w-4 h-4 text-emerald-400" />,
        run: () => {
          setCommandPaletteOpen(false);
          setCaseStudyTopic("anamika");
          setCaseStudyOpen(true);
        },
      },
      {
        id: "sec-skills",
        group: "Sections",
        label: "Jump to 3D Skill Constellation",
        hint: "#skills",
        icon: <Compass className="w-4 h-4 text-brand-cyan" />,
        run: () => scrollToSection("skills"),
      },
      {
        id: "sec-projects",
        group: "Sections",
        label: "Jump to Featured Systems & Live Sandboxes",
        hint: "#projects",
        icon: <FileText className="w-4 h-4 text-brand-cyan" />,
        run: () => scrollToSection("projects"),
      },
      {
        id: "sec-milestones",
        group: "Sections",
        label: "Jump to Verified Founder Milestones",
        hint: "#milestones",
        icon: <Rocket className="w-4 h-4 text-emerald-400" />,
        run: () => scrollToSection("milestones"),
      },
      {
        id: "sec-experience",
        group: "Sections",
        label: "Jump to Experience Timeline",
        hint: "#experience",
        icon: <Briefcase className="w-4 h-4 text-brand-violet" />,
        run: () => scrollToSection("experience"),
      },
      {
        id: "sec-survival",
        group: "Sections",
        label: "Jump to AI Agents Survival Guide '26",
        hint: "#survival-guide",
        icon: <FileText className="w-4 h-4 text-brand-cyan" />,
        run: () => scrollToSection("survival-guide"),
      },
      {
        id: "sec-contact",
        group: "Sections",
        label: "Jump to Direct Contact & Social Links",
        hint: "#contact",
        icon: <Mail className="w-4 h-4 text-brand-cyan" />,
        run: () => scrollToSection("contact"),
      },
      {
        id: "mode-default",
        group: "Persona Modes",
        label: "Switch Persona Mode -> Default Overview",
        hint: "All disciplines",
        icon: <Sparkles className="w-4 h-4 text-gray-300" />,
        run: () => {
          setMode("default");
          setCommandPaletteOpen(false);
        },
      },
      {
        id: "mode-founder",
        group: "Persona Modes",
        label: "Switch Persona Mode -> Founder & Cloud",
        hint: "0-to-1 AI Focus",
        icon: <Rocket className="w-4 h-4 text-brand-violet" />,
        run: () => {
          setMode("founder");
          setCommandPaletteOpen(false);
        },
      },
      {
        id: "mode-recruiter",
        group: "Persona Modes",
        label: "Switch Persona Mode -> Technical Recruiter",
        hint: "Full-Stack Focus",
        icon: <Briefcase className="w-4 h-4 text-brand-cyan" />,
        run: () => {
          setMode("recruiter");
          setCommandPaletteOpen(false);
        },
      },
      {
        id: "mode-creative",
        group: "Persona Modes",
        label: "Switch Persona Mode -> Creative & 4K Post",
        hint: "Cinema & 3D",
        icon: <Palette className="w-4 h-4 text-[#D4AF37]" />,
        run: () => {
          setMode("creative");
          setCommandPaletteOpen(false);
        },
      },
    ],
    [
      reduceMotion,
      setCaseStudyOpen,
      setCaseStudyTopic,
      setCommandPaletteOpen,
      setMiniBrainOpen,
      setMode,
      setReduceMotion,
      setScanModalOpen,
    ]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isCommandPaletteOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setQuery("");
      setSelectedIndex(0);
      window.requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isCommandPaletteOpen]);

  const isPointerOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length > 0) setSelectedIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="command-palette-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        setCommandPaletteOpen(false);
      }}
      onPointerDown={(e) => {
        if (dialogRef.current) pressedOutsideRef.current = isPointerOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if (dialogRef.current && pressedOutsideRef.current && isPointerOutside(e, dialogRef.current)) {
          dialogRef.current.close();
        }
        pressedOutsideRef.current = false;
      }}
      onKeyDown={handleKeyDown}
      className="m-auto w-[min(94vw,640px)] max-h-[82vh] rounded-2xl border border-white/15 bg-[#080a18]/95 text-white p-0 shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
    >
      <h2 id="command-palette-title" className="sr-only">
        Command Palette
      </h2>

      {/* Search Bar */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 bg-white/[0.02]">
        <Search className="w-4 h-4 text-brand-cyan shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects, 3D skills, sections, or commands..."
          aria-label="Search portfolio commands"
          className="flex-1 bg-transparent text-sm font-sans text-white placeholder-gray-400 focus:outline-none"
        />
        <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono rounded bg-white/10 text-gray-300 border border-white/10">
          ESC
        </kbd>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close Command Palette"
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Results List */}
      <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1 hide-scrollbar" role="listbox" aria-label="Commands">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm font-mono text-gray-400">
            No matching commands. Try &quot;Aegis&quot;, &quot;3D&quot;, &quot;Deoyani&quot;, or &quot;Resume&quot;.
          </div>
        ) : (
          filtered.map((item, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={active}
                onMouseEnter={() => setSelectedIndex(idx)}
                onClick={item.run}
                className={cn(
                  "w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer border",
                  active
                    ? "bg-brand-cyan/12 border-brand-cyan/35 text-white"
                    : "bg-transparent border-transparent text-gray-300 hover:bg-white/5"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.label}</div>
                    <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">
                      {item.group}
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-brand-cyan/90 shrink-0 hidden sm:inline">
                  {item.hint}
                </span>
              </button>
            );
          })
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-white/10 bg-black/50 flex items-center justify-between text-[11px] font-mono text-gray-400">
        <span>↑↓ Navigate · Enter Select</span>
        <span>Zero-Leak Spatial Navigation</span>
      </div>
    </dialog>
  );
}
