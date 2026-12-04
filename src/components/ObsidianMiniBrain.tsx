import { motion, AnimatePresence } from "motion/react";
import { Terminal, Send, Sparkles, X, RotateCcw, Cpu, ShieldCheck } from "lucide-react";
import React, { useState, useRef, useEffect } from "react";
import { useAppState } from "../AppStateContext";
import { useAnalytics } from "../hooks/useFirebase";
import { assistantPrompts, skillsData, projectsData, experienceData, certificationsData } from "../data";
import {
  queryMiniBrain,
  checkEdgeAiStatus,
  type ChatMessage,
  type EdgeHealthStatus,
} from "../services/geminiService";

interface Message {
  id: string;
  sender: "user" | "system";
  text: React.ReactNode;
  rawText?: string;
  engineLabel?: string;
  isAi?: boolean;
}

/**
 * Strictly validates URLs before rendering clickable anchors to eliminate javascript:/data: XSS.
 */
function isSafeHref(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

/**
 * Formats AI text response into structured markdown elements (headings, lists, code, links, bold).
 */
function FormattedAiResponse({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let currentList: string[] = [];
  let isNumbered = false;
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];

  const flushList = (key: number) => {
    if (currentList.length > 0) {
      if (isNumbered) {
        elements.push(
          <ol key={`ol-${key}`} className="list-decimal pl-5 space-y-1.5 my-2 text-xs sm:text-sm text-gray-300 font-sans">
            {currentList.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{renderInlineMarkdown(item)}</li>
            ))}
          </ol>
        );
      } else {
        elements.push(
          <ul key={`ul-${key}`} className="list-disc pl-5 space-y-1.5 my-2 text-xs sm:text-sm text-gray-300 font-sans">
            {currentList.map((item, idx) => (
              <li key={idx} className="leading-relaxed">{renderInlineMarkdown(item)}</li>
            ))}
          </ul>
        );
      }
      currentList = [];
    }
  };

  lines.forEach((line, index) => {
    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        elements.push(
          <pre key={`code-${index}`} className="p-3 my-2 rounded-lg bg-black/70 border border-brand-cyan/20 font-mono text-xs text-brand-cyan overflow-x-auto">
            <code>{codeBlockLines.join("\n")}</code>
          </pre>
        );
        codeBlockLines = [];
        inCodeBlock = false;
      } else {
        flushList(index);
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      return;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      flushList(index);
      return;
    }

    const bulletMatch = trimmed.match(/^[\*\-]\s+(.*)$/);
    if (bulletMatch) {
      if (isNumbered && currentList.length > 0) flushList(index);
      isNumbered = false;
      currentList.push(bulletMatch[1]);
      return;
    }

    const numberMatch = trimmed.match(/^\d+[\.\)]\s+(.*)$/);
    if (numberMatch) {
      if (!isNumbered && currentList.length > 0) flushList(index);
      isNumbered = true;
      currentList.push(numberMatch[1]);
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      flushList(index);
      elements.push(
        <div key={index} className="font-bold text-sm sm:text-base mt-3 mb-1 text-brand-cyan flex items-center gap-1.5">
          <span className="text-brand-cyan text-xs">›</span>
          <span>{renderInlineMarkdown(headingMatch[2])}</span>
        </div>
      );
      return;
    }

    if (trimmed === "***" || trimmed === "---" || trimmed === "___") {
      flushList(index);
      elements.push(<hr key={index} className="border-white/10 my-2.5" />);
      return;
    }

    const quoteMatch = trimmed.match(/^>\s*(.*)$/);
    if (quoteMatch) {
      flushList(index);
      elements.push(
        <div key={index} className="p-2.5 my-2 rounded-lg bg-white/5 border-l-2 border-brand-cyan text-xs sm:text-sm text-gray-300 italic font-sans">
          {renderInlineMarkdown(quoteMatch[1])}
        </div>
      );
      return;
    }

    flushList(index);
    elements.push(
      <p key={index} className="text-xs sm:text-sm text-gray-200 leading-relaxed font-sans my-1.5">
        {renderInlineMarkdown(trimmed)}
      </p>
    );
  });

  if (inCodeBlock && codeBlockLines.length > 0) {
    elements.push(
      <pre key="code-end" className="p-3 my-2 rounded-lg bg-black/70 border border-brand-cyan/20 font-mono text-xs text-brand-cyan overflow-x-auto">
        <code>{codeBlockLines.join("\n")}</code>
      </pre>
    );
  }

  flushList(lines.length);

  return <div className="space-y-1">{elements}</div>;
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s<)"]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={match.index} className="text-white font-semibold">
          {renderInlineMarkdown(token.slice(2, -2))}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      parts.push(
        <em key={match.index} className="text-gray-200 italic">
          {renderInlineMarkdown(token.slice(1, -1))}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code key={match.index} className="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[11px] sm:text-xs text-brand-cyan border border-white/5">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[") && token.includes("](")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const isExternal = linkMatch[2].startsWith("http://") || linkMatch[2].startsWith("https://");
        parts.push(
          <a
            key={match.index}
            href={linkMatch[2]}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-brand-cyan hover:underline inline-flex items-center gap-0.5 font-medium"
          >
            {linkMatch[1]} {isExternal ? "↗" : ""}
          </a>
        );
      } else if (linkMatch) {
        parts.push(linkMatch[1]);
      }
    } else if ((token.startsWith("http://") || token.startsWith("https://")) && isSafeHref(token)) {
      parts.push(
        <a
          key={match.index}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-cyan hover:underline inline-flex items-center gap-0.5 font-medium underline"
        >
          {token} ↗
        </a>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

export function ObsidianMiniBrain() {
  const { isMiniBrainOpen, setMiniBrainOpen, setCaseStudyOpen, setCaseStudyTopic, reduceMotion } = useAppState();
  const { recordEvent } = useAnalytics();
  const [edgeStatus, setEdgeStatus] = useState<EdgeHealthStatus>({ online: false, aiConfigured: false });
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "system",
      text: "Connection established. I am Obsidian Mini Brain — Aniket Dhuri's zero-leak AI portfolio terminal grounded across Aegis Health AI, Deoyani Movies OTT, Anamika Tours, and ArthaDesk. Ask in English, Marathi, or Hindi, or type 'help'.",
      rawText: "Obsidian Mini Brain ready. Grounded across Aniket Dhuri's verified public portfolio.",
      engineLabel: "Zero-Leak Edge Terminal",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMiniBrainOpen) {
      recordEvent("open_minibrain");
      checkEdgeAiStatus().then(setEdgeStatus).catch(() => {});
      const prevBodyOverflow = document.body.style.overflow;
      const prevHtmlOverflow = document.documentElement.style.overflow;
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setMiniBrainOpen(false);
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = prevBodyOverflow;
        document.documentElement.style.overflow = prevHtmlOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isMiniBrainOpen, setMiniBrainOpen, recordEvent]);

  useEffect(() => {
    if (isMiniBrainOpen && chatScrollRef.current) {
      const container = chatScrollRef.current;
      const timer = window.setTimeout(() => {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [messages, isThinking, isMiniBrainOpen, reduceMotion]);

  const handleResetTerminal = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: "system",
        text: "Terminal reset. Obsidian Mini Brain online with zero-client-secret Edge AI routing. Ask anything about Aegis Health AI, Deoyani Movies OTT, Anamika Tours, startup milestones, or architecture.",
        rawText: "Terminal reset. Obsidian Mini Brain online.",
        engineLabel: "Zero-Leak Edge Terminal",
      },
    ]);
  };

  const appendSystemMessage = (text: React.ReactNode, rawText: string, engineLabel = "Obsidian Terminal", isAi = false) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        sender: "system",
        text,
        rawText,
        engineLabel,
        isAi,
      },
    ]);
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || isThinking) return;

    const trimmedText = text.trim().slice(0, 800);
    const lowerText = trimmedText.toLowerCase();

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: trimmedText,
      rawText: trimmedText,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");

    // FAST LOCAL COMMANDS (instant zero-latency responses)
    if (lowerText === "clear" || lowerText === "cls") {
      handleResetTerminal();
      return;
    }

    if (lowerText === "help") {
      appendSystemMessage(
        <div className="font-mono text-xs sm:text-sm space-y-1">
          <div className="text-brand-cyan mb-2">AVAILABLE TERMINAL COMMANDS:</div>
          <div><span className="text-brand-violet mr-2">›</span>about</div>
          <div><span className="text-brand-violet mr-2">›</span>projects</div>
          <div><span className="text-brand-cyan mr-2">›</span>aegis (Aegis Health AI v2.1)</div>
          <div><span className="text-brand-gold mr-2">›</span>ott / deoyani (Deoyani Movies OTT)</div>
          <div><span className="text-emerald-400 mr-2">›</span>anamika (Anamika Tours AI Platform)</div>
          <div><span className="text-brand-gold mr-2">›</span>drm (Zero-Trust Anti-Piracy)</div>
          <div><span className="text-emerald-400 mr-2">›</span>milestones (NVIDIA Inception · Google Cloud · AWS)</div>
          <div><span className="text-brand-cyan mr-2">›</span>security (Zero-Client-Secret Architecture)</div>
          <div><span className="text-brand-violet mr-2">›</span>skills / experience / education / certifications</div>
          <div><span className="text-brand-gold mr-2">›</span>resume (Download Official PDF)</div>
          <div><span className="text-brand-violet mr-2">›</span>contact / survival-guide / playbook</div>
          <div><span className="text-brand-gold mr-2">›</span>case-study aegis-health-ai | deoyani-movies | anamika-tours</div>
          <div><span className="text-brand-cyan mr-2">›</span>clear (Reset Terminal)</div>
          <div className="text-xs text-gray-400 pt-2 border-t border-white/5 mt-2">
            Ask any open-ended question in English, Marathi (मराठी), or Hindi (हिंदी)! Routed via our zero-leak Edge AI gateway.
          </div>
        </div>,
        "Command: help"
      );
      return;
    }

    if (lowerText === "about" || lowerText === "bio" || lowerText === "profile") {
      appendSystemMessage(
        <div className="space-y-3 font-sans">
          <span className="font-mono text-[10px] text-brand-cyan bg-brand-cyan/15 px-2 py-0.5 rounded tracking-widest uppercase border border-brand-cyan/30">
            EXECUTIVE PROFILE // ANIKET DHURI
          </span>
          <div className="font-display font-bold text-base text-white">
            Aniket Dhuri — Product Manager, AI Generalist &amp; Chief Architect
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Based in Mumbai, India. Systems builder operating at the intersection of applied multi-agent AI (Aegis Health AI), zero-trust OTT streaming (Deoyani Movies), luxury AI travel engineering (Anamika Tours), and 5+ years of 4K theatrical post-production.
          </p>
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 space-y-2 text-xs text-gray-300">
            <div>
              <strong className="text-brand-cyan">Founder &amp; Lead Architect — Aegis Health AI:</strong>
              <p className="text-gray-400 mt-0.5">Live v2.1 clinical AI platform backed by NVIDIA Inception, Google for Startups Cloud Program, and AWS Activate.</p>
            </div>
            <div>
              <strong className="text-brand-gold">Chief Architect — Deoyani Movies OTT:</strong>
              <p className="text-gray-400 mt-0.5">Direct-to-consumer OTT portal with Widevine/FairPlay cbcs DRM, 10m ephemeral HMAC tokens, 30s 2-device mutex, and live Razorpay TVOD.</p>
            </div>
            <div>
              <strong className="text-emerald-400">Product Architect — Anamika Tours:</strong>
              <p className="text-gray-400 mt-0.5">Quiet-Luxury travel platform with multilingual EN/HI/MR Edge AI Concierge, MapLibre, Blender 3D dioramas, and transparent INR/GST/TCS engine.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs">
            <button
              onClick={() => {
                setCaseStudyTopic("aegis");
                setMiniBrainOpen(false);
                setCaseStudyOpen(true);
              }}
              className="px-3 py-1.5 bg-brand-cyan/15 hover:bg-brand-cyan/25 text-brand-cyan rounded border border-brand-cyan/30 transition-all cursor-pointer"
            >
              Aegis Health AI Blueprint →
            </button>
            <button
              onClick={() => {
                setCaseStudyTopic("anamika");
                setMiniBrainOpen(false);
                setCaseStudyOpen(true);
              }}
              className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 rounded border border-emerald-500/30 transition-all cursor-pointer"
            >
              Anamika Tours Blueprint →
            </button>
            <a
              href="/Aniket_Dhuri_Executive_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-brand-gold/15 hover:bg-brand-gold/25 text-brand-gold rounded border border-brand-gold/30 transition-all cursor-pointer"
            >
              Official Resume (PDF) ↗
            </a>
          </div>
        </div>,
        "Aniket Dhuri Executive Profile & Flagship Systems Overview"
      );
      return;
    }

    if (lowerText === "aegis" || lowerText === "aegis-health-ai") {
      appendSystemMessage(
        <div className="space-y-3 font-sans">
          <span className="font-mono text-[10px] text-brand-cyan bg-brand-cyan/15 px-2 py-0.5 rounded tracking-widest uppercase border border-brand-cyan/30">
            LIVE PRODUCTION v2.1 // NVIDIA INCEPTION &amp; GOOGLE FOR STARTUPS
          </span>
          <div className="font-display font-bold text-base text-white">Aegis Health AI</div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Clinical-grade health intelligence &amp; multi-agent diagnostic copilot live at <strong>aegishealthai.co.in</strong>. Officially backed by <strong>NVIDIA Inception</strong>, <strong>Google for Startups Cloud Program</strong>, and <strong>AWS Activate</strong>.
          </p>
          <ul className="text-xs text-gray-400 pl-4 list-disc space-y-1">
            <li><strong>Spotlight Clinical Search (Cmd+K):</strong> Grounded medical protocol retrieval via Google Cloud Discovery Engine.</li>
            <li><strong>Multi-Agent Consensus:</strong> Vertex AI Agent Runtime combining Gemini, Anthropic Claude (AWS Bedrock), and NVIDIA NIM.</li>
            <li><strong>3-Tier SBAR Disclosure:</strong> Triage Radar → Structured SBAR summary → Grounded citations + NLM RxNorm drug interaction checks.</li>
            <li><strong>Zero-Leak Edge Gateway:</strong> Cloudflare Worker proxy with RS256 Firebase JWT verification and India DPDP Act 2023 isolation.</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => {
                setCaseStudyTopic("aegis");
                setMiniBrainOpen(false);
                setCaseStudyOpen(true);
              }}
              className="px-4 py-2 bg-brand-cyan text-black font-bold text-xs rounded-lg hover:opacity-90 transition-all font-mono cursor-pointer"
            >
              Open Aegis v2.1 Blueprint →
            </button>
            <a
              href="https://aegishealthai.co.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-mono text-xs rounded-lg border border-white/20 transition-all"
            >
              Visit aegishealthai.co.in ↗
            </a>
          </div>
        </div>,
        "Aegis Health AI v2.1 Live Production details"
      );
      return;
    }

    if (lowerText === "anamika" || lowerText === "anamika-tours") {
      appendSystemMessage(
        <div className="space-y-3 font-sans">
          <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded tracking-widest uppercase border border-emerald-500/30">
            QUIET-LUXURY AI TRAVEL PLATFORM // LIVE
          </span>
          <div className="font-display font-bold text-base text-white">Anamika Tours</div>
          <p className="text-xs text-gray-300 leading-relaxed">
            Mumbai-headquartered family, group, and senior-pilgrimage travel platform live at <strong>anamikatours.com</strong> — <em>"Quiet Luxury. Indian Heart. Zero Surprises."</em>
          </p>
          <ul className="text-xs text-gray-400 pl-4 list-disc space-y-1">
            <li><strong>3 Curated Pillars:</strong> India Beauty, Sacred Pilgrimage Luxury (senior-assisted), and Foreign Trending Budget-Luxury.</li>
            <li><strong>Multilingual Edge AI Concierge:</strong> English, Hindi/Hinglish, and Marathi via Cloudflare Edge Worker with zero exposed client keys.</li>
            <li><strong>Spatial &amp; Collaborative UX:</strong> MapLibre interactive maps, Cobe globe, Blender 3D dioramas, collaborative Family Trip Rooms, and transparent INR + GST/TCS math.</li>
            <li><strong>Privacy First:</strong> First-party Firebase Auth reverse proxy and India DPDP-aligned Traveler PII Vault.</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => {
                setCaseStudyTopic("anamika");
                setMiniBrainOpen(false);
                setCaseStudyOpen(true);
              }}
              className="px-4 py-2 bg-emerald-400 text-black font-bold text-xs rounded-lg hover:opacity-90 transition-all font-mono cursor-pointer"
            >
              Open Anamika Architecture →
            </button>
            <a
              href="https://anamikatours.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-mono text-xs rounded-lg border border-white/20 transition-all"
            >
              Visit anamikatours.com ↗
            </a>
          </div>
        </div>,
        "Anamika Tours AI Travel Platform details"
      );
      return;
    }

    if (lowerText === "milestones" || lowerText === "startup milestones") {
      appendSystemMessage(
        <div className="space-y-2.5 font-sans">
          <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded tracking-widest uppercase border border-emerald-500/30">
            VERIFIED STARTUP BACKING // AEGIS HEALTH AI
          </span>
          <ul className="text-xs text-gray-300 pl-4 list-disc space-y-1.5">
            <li><strong className="text-emerald-400">NVIDIA Inception Program (Nov 2026):</strong> Approved member of NVIDIA's global AI &amp; accelerated computing startup community.</li>
            <li><strong className="text-blue-400">Google for Startups Cloud Program (Nov 2026):</strong> Approved for official Google Cloud startup support &amp; credits.</li>
            <li><strong className="text-orange-400">AWS Activate (Jun 2026):</strong> Approved Amazon Web Services startup infrastructure credits.</li>
            <li><strong className="text-brand-cyan">Microsoft Azure:</strong> Official startup ecosystem backing.</li>
          </ul>
        </div>,
        "Verified startup approvals: NVIDIA Inception, Google for Startups Cloud Program, AWS Activate, Microsoft Azure."
      );
      return;
    }

    if (lowerText === "security") {
      appendSystemMessage(
        <div className="space-y-2.5 font-sans">
          <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded tracking-widest uppercase border border-emerald-500/30">
            ZERO-CLIENT-SECRET ARCHITECTURE
          </span>
          <ul className="text-xs text-gray-300 pl-4 list-disc space-y-1.5">
            <li><strong>Zero Client API Keys:</strong> No Gemini API key is ever bundled into Vite JS assets or sent in URL query strings.</li>
            <li><strong>Hardened Edge Proxy:</strong> Requests route to same-origin <code>/api/minibrain</code> on Cloudflare Worker <code>aniket-cv-edge</code> using encrypted server secrets and <code>x-goog-api-key</code> headers.</li>
            <li><strong>Defense in Depth:</strong> Strict Origin/CORS allowlist, per-IP edge rate limiting, payload size caps, prompt-injection &amp; secret-redaction output filter, strict CSP headers, hardened Firestore rules, and automated CI build secret guards.</li>
          </ul>
        </div>,
        "Security architecture: zero client secrets, Cloudflare Edge proxy, CSP headers, and CI secret guards."
      );
      return;
    }

    if (lowerText === "resume" || lowerText === "cv" || lowerText === "download cv" || lowerText === "download resume") {
      appendSystemMessage(
        <div className="space-y-3 font-sans">
          <span className="font-mono text-[10px] text-[#D4AF37] bg-[#D4AF37]/15 px-2 py-0.5 rounded tracking-widest uppercase border border-[#D4AF37]/30">
            OFFICIAL CURRICULUM VITAE (PDF)
          </span>
          <div className="font-display font-bold text-base text-white">
            Aniket Dhuri — Executive Resume (Updated 2026)
          </div>
          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            Print-ready 2-page executive resume covering Aegis Health AI (NVIDIA Inception &amp; Google for Startups), Deoyani Movies OTT, Anamika Tours, ArthaDesk, and 5+ years of 4K theatrical post-production.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="/Aniket_Dhuri_Executive_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              download="Aniket_Dhuri_Executive_Resume.pdf"
              className="px-4 py-2 bg-brand-cyan text-black font-semibold text-xs rounded-lg hover:bg-opacity-80 transition-all font-mono inline-flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.2)]"
            >
              Download PDF
            </a>
            <a
              href="/Aniket_Dhuri_Executive_Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white/10 text-white font-semibold text-xs rounded-lg hover:bg-white/20 transition-all font-mono inline-flex items-center gap-2 cursor-pointer"
            >
              Open in New Tab ↗
            </a>
          </div>
        </div>,
        "Official Resume PDF available at /Aniket_Dhuri_Executive_Resume.pdf"
      );
      return;
    }

    if (lowerText === "case-study aegis-health-ai" || lowerText === "case-study aegis") {
      setCaseStudyTopic("aegis");
      setMiniBrainOpen(false);
      setCaseStudyOpen(true);
      return;
    }

    if (lowerText === "case-study deoyani-movies" || lowerText === "case-study deoyani") {
      setCaseStudyTopic("deoyani");
      setMiniBrainOpen(false);
      setCaseStudyOpen(true);
      return;
    }

    if (lowerText === "case-study anamika-tours" || lowerText === "case-study anamika") {
      setCaseStudyTopic("anamika");
      setMiniBrainOpen(false);
      setCaseStudyOpen(true);
      return;
    }

    if (lowerText === "survival-guide") {
      appendSystemMessage(
        <div className="space-y-3">
          <span className="font-mono text-[10px] text-brand-cyan bg-brand-cyan/15 px-2 py-0.5 rounded tracking-widest uppercase">
            TECHNICAL GUIDE
          </span>
          <div className="font-display font-bold text-base text-white">Free-Tier AI Survival Guide</div>
          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            Comprehensive technical manual mapping provider rate ceilings (RPM, TPM, RPD), fallback routers, adaptive rate limiters, and system prompt compression strategies.
          </p>
          <button
            onClick={() => {
              setMiniBrainOpen(false);
              setTimeout(() => {
                document.getElementById("survival-guide")?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            className="px-4 py-2 bg-brand-cyan text-black font-semibold text-xs rounded-lg hover:bg-opacity-80 transition-all font-mono inline-block cursor-pointer"
          >
            Scroll to Survival Guide Section
          </button>
        </div>,
        "Free-Tier AI Survival Guide"
      );
      return;
    }

    if (lowerText === "playbook") {
      appendSystemMessage(
        <div className="space-y-3">
          <span className="font-mono text-[10px] text-brand-violet bg-brand-violet/10 px-2 py-0.5 rounded tracking-widest uppercase">
            ARCHITECTURAL MANUAL
          </span>
          <div className="font-display font-bold text-base text-white">Aegis Multi-Agent Playbook</div>
          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            Covers serial queue lock schemes, automatic multi-model failover routing (Gemini, Claude via Bedrock, NVIDIA NIM), and context compression for autonomous agent loops.
          </p>
          <button
            onClick={() => {
              setCaseStudyTopic("aegis");
              setMiniBrainOpen(false);
              setCaseStudyOpen(true);
            }}
            className="px-4 py-2 bg-brand-violet text-white font-semibold text-xs rounded-lg hover:bg-opacity-80 border border-brand-violet/30 transition-all font-mono inline-block cursor-pointer shadow-[0_0_15px_rgba(138,43,226,0.3)]"
          >
            Launch Architecture Playbook
          </button>
        </div>,
        "Aegis Multi-Agent Playbook"
      );
      return;
    }

    if (lowerText === "ott" || lowerText === "deoyani" || lowerText === "deoyani-movies") {
      appendSystemMessage(
        <div className="space-y-3">
          <span className="font-mono text-[10px] text-brand-gold bg-brand-gold/15 px-2 py-0.5 rounded tracking-widest uppercase border border-brand-gold/30">
            FLAGSHIP OTT ARCHITECTURE
          </span>
          <div className="font-display font-bold text-base text-white">Deoyani Movies OTT Platform</div>
          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            As Chief Architect, Lead OTT Systems Engineer &amp; Sr. Video Editor at Deoyani Movies Pvt Ltd (founded by Matchindra Chate), I engineered the direct-to-consumer theatrical OTT streaming ecosystem at <strong>deoyanimovies.com</strong>.
          </p>
          <ul className="text-xs text-gray-400 font-sans pl-4 list-disc space-y-1">
            <li><strong>Commercial TVOD:</strong> ₹25 for 72hr access &amp; VIP passes with live Razorpay + HMAC-SHA256 webhooks.</li>
            <li><strong>Encrypted Edge CDN:</strong> Dedicated Bunny Stream CDN, MediaCage ClearKey &amp; Widevine/FairPlay cbcs CENC DRM, and 10m expiring tokens.</li>
            <li><strong>Concurrency Hardening:</strong> Sliding-window 30s heartbeat with strict 2-device ceiling and mobile privacy blanking.</li>
            <li><strong>Multilingual AI Concierge:</strong> Marathi, Hindi, and English catalog discovery &amp; studio trivia.</li>
          </ul>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => {
                setCaseStudyTopic("deoyani");
                setMiniBrainOpen(false);
                setCaseStudyOpen(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-brand-gold to-amber-500 text-black font-bold text-xs rounded-lg hover:opacity-90 transition-all font-mono inline-block cursor-pointer"
            >
              Launch OTT Blueprint &amp; DRM Playbook
            </button>
            <a
              href="https://www.deoyanimovies.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-mono text-xs rounded-lg border border-white/20 transition-all"
            >
              Visit www.deoyanimovies.com ↗
            </a>
          </div>
        </div>,
        "Deoyani Movies OTT Platform details"
      );
      return;
    }

    if (lowerText === "drm" || lowerText === "streaming") {
      appendSystemMessage(
        <div className="space-y-3">
          <span className="font-mono text-[10px] text-brand-gold bg-brand-gold/15 px-2 py-0.5 rounded tracking-widest uppercase border border-brand-gold/30">
            ZERO-TRUST DRM &amp; CONCURRENCY
          </span>
          <div className="font-display font-bold text-base text-white">Anti-Piracy &amp; DRM Pipeline</div>
          <p className="text-xs text-gray-300 leading-relaxed font-sans">
            4-pillar zero-trust defense protecting theatrical releases against stream ripping and credential sharing:
          </p>
          <ol className="text-xs text-gray-400 font-sans pl-4 list-decimal space-y-1">
            <li><strong>Zero-Trust Ephemeral Tokens:</strong> HMAC-SHA256 signed playback URLs with 10-minute TTL bound to client IP &amp; referrer.</li>
            <li><strong>Multi-DRM Encryption:</strong> Widevine L1/L3 &amp; Apple FairPlay AES-128 cbcs CENC with MediaCage ClearKey protection.</li>
            <li><strong>Sliding-Window Heartbeat:</strong> Cloud Firestore distributed session tracking locking concurrent streams to max 2 devices.</li>
            <li><strong>Native &amp; Forensic Guard:</strong> Android <code>FLAG_SECURE</code> screen-capture blocking and app-switcher privacy blanking.</li>
          </ol>
          <button
            onClick={() => {
              setCaseStudyTopic("deoyani");
              setMiniBrainOpen(false);
              setCaseStudyOpen(true);
            }}
            className="px-4 py-2 bg-brand-gold text-black font-semibold text-xs rounded-lg hover:bg-opacity-80 transition-all font-mono inline-block cursor-pointer mt-1"
          >
            Open Interactive DRM Simulator
          </button>
        </div>,
        "Anti-Piracy & DRM Pipeline details"
      );
      return;
    }

    if (lowerText === "skills") {
      appendSystemMessage(
        <div className="font-mono text-xs sm:text-sm space-y-1.5">
          <div className="text-brand-cyan mb-2">IDENTIFIED CAPABILITY DOMAINS:</div>
          {skillsData.map((s) => (
            <div key={s.id} className="text-gray-300">
              <span className="text-brand-green mr-2">+</span>
              <strong className="text-white">{s.name}</strong> <span className="text-gray-500">({s.category})</span>
            </div>
          ))}
        </div>,
        "Skills domains overview"
      );
      return;
    }

    if (lowerText === "projects") {
      appendSystemMessage(
        <div className="font-mono text-xs sm:text-sm space-y-2.5">
          <div className="text-brand-cyan mb-1">FEATURED SYSTEMS ({projectsData.length}):</div>
          {projectsData.map((p) => (
            <div key={p.id} className="border-l-2 border-white/10 pl-3">
              <div className="font-bold text-white flex items-center gap-2">
                <span>{p.title}</span>
                {p.link && (
                  <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-[11px] text-brand-cyan hover:underline font-normal">
                    Live ↗
                  </a>
                )}
              </div>
              <div className="text-xs text-gray-400 font-sans">{p.shortDesc}</div>
            </div>
          ))}
        </div>,
        "Featured systems list"
      );
      return;
    }

    if (lowerText === "experience") {
      appendSystemMessage(
        <div className="font-mono text-xs sm:text-sm space-y-2.5">
          <div className="text-brand-cyan mb-1">EXPERIENCE TIMELINE:</div>
          {experienceData.map((e) => (
            <div key={e.id} className="border-l-2 border-brand-violet/40 pl-3">
              <div className="font-bold text-white">{e.role}</div>
              <div className="text-xs text-brand-cyan">{e.company} · {e.duration}</div>
            </div>
          ))}
        </div>,
        "Experience timeline summary"
      );
      return;
    }

    if (lowerText === "education") {
      appendSystemMessage(
        <div className="space-y-1.5 text-xs text-gray-300 font-sans">
          <div className="font-mono text-brand-cyan text-[11px] uppercase">Education</div>
          <div className="font-bold text-white text-sm">Diploma in Electronics &amp; Telecommunication Engineering (EXTC)</div>
          <p className="text-gray-400">Maharashtra State Board of Technical Education (MSBTE) — signal processing, digital communications, microcontrollers, network architecture, and systems telemetry.</p>
        </div>,
        "Education: Diploma in EXTC (MSBTE)"
      );
      return;
    }

    if (lowerText === "certifications") {
      appendSystemMessage(
        <div className="font-mono text-xs space-y-1.5">
          <div className="text-brand-cyan mb-1">VERIFIED CERTIFICATIONS ({certificationsData.length}):</div>
          {certificationsData.map((c) => (
            <div key={c.id} className="text-gray-300">
              <span className="text-brand-violet mr-2">›</span>
              <span className="text-white">{c.name}</span> — <span className="text-gray-400">{c.issuer}{c.score ? ` (${c.score})` : ""}</span>
            </div>
          ))}
        </div>,
        "Verified certifications list"
      );
      return;
    }

    if (lowerText === "contact") {
      appendSystemMessage(
        <div className="space-y-1.5 text-xs text-gray-200 font-sans">
          <div className="font-mono text-brand-cyan text-[11px] uppercase">Direct Public Channels</div>
          <p>WhatsApp: <a href="https://wa.me/919969330257?text=Hi%20Aniket%2C%20I%20visited%20your%20Living%20CV%20and%20would%20love%20to%20connect." target="_blank" rel="noopener noreferrer" className="font-mono text-emerald-400 hover:underline">+91 99693 30257 ↗</a></p>
          <p>Personal: <a href="mailto:dhurianiket@gmail.com" className="font-mono text-brand-cyan hover:underline">dhurianiket@gmail.com</a></p>
          <p>Work: <a href="mailto:aniket@aegishealthai.co.in" className="font-mono text-brand-cyan hover:underline">aniket@aegishealthai.co.in</a></p>
          <p>LinkedIn: <a href="https://www.linkedin.com/in/aniket-dhuri-273094225" target="_blank" rel="noopener noreferrer" className="font-mono text-brand-cyan hover:underline">linkedin.com/in/aniket-dhuri ↗</a></p>
          <p>GitHub: <a href="https://github.com/dhurianiket" target="_blank" rel="noopener noreferrer" className="font-mono text-brand-cyan hover:underline">github.com/dhurianiket ↗</a></p>
        </div>,
        "Contact channels for Aniket Dhuri"
      );
      return;
    }

    if (lowerText === "ai-generalist") {
      appendSystemMessage(
        <FormattedAiResponse content={"### What is an AI Generalist?\nAniket connects the full applied-AI product loop:\n- **Agentic Architecture:** Multi-agent orchestration (Vertex AI, Gemini, Claude via AWS Bedrock, NVIDIA NIM), structured JSON grounding, and fault-tolerant failover.\n- **Zero-Leak Edge Engineering:** React 19, TypeScript, Cloudflare Workers, Firebase, and automated bundle secret guards.\n- **Creative Technologist:** 5+ years of 4K cinematic post-production, color grading, and motion design."} />,
        "AI Generalist overview"
      );
      return;
    }

    // ALL OTHER QUERIES GO THROUGH ZERO-LEAK EDGE WORKER PROXY -> GROUNDED LOCAL FALLBACK
    setIsThinking(true);
    try {
      const historyForEdge: ChatMessage[] = messages
        .filter((m) => typeof m.rawText === "string" && m.rawText.trim().length > 0)
        .slice(-8)
        .map((m) => ({
          sender: m.sender,
          text: m.rawText!,
        }));

      const result = await queryMiniBrain(trimmedText, historyForEdge);

      appendSystemMessage(
        <FormattedAiResponse content={result.reply} />,
        result.reply,
        result.mode === "edge-gemini"
          ? `Edge Gemini (${result.model || "Flash"}) · Zero-Leak`
          : "Grounded Portfolio Engine · Zero-Leak",
        result.mode === "edge-gemini"
      );
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <AnimatePresence>
      {isMiniBrainOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center sm:p-6 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Obsidian Mini Brain Terminal"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMiniBrainOpen(false)}
            className="fixed inset-0 bg-[#03040b]/88 backdrop-blur-md"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            className="relative z-10 w-full sm:max-w-4xl h-[90dvh] sm:h-[82dvh] sm:max-h-[760px] flex flex-col border border-brand-cyan/25 rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(0,240,255,0.12)] bg-[#080b18]"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-4 flex items-center justify-between border-b border-white/10 bg-[#0c1022] shrink-0">
              <div className="flex items-center gap-3">
                <Terminal className="w-5 h-5 sm:w-6 sm:h-6 text-brand-cyan" />
                <h2 className="font-display text-lg sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  Obsidian <span className="text-gradient-cyan">Mini Brain</span>
                  <Sparkles className="w-3 h-3 text-brand-violet animate-pulse hidden sm:block" />
                </h2>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div
                  title="Zero client-side API keys — all live inference proxied server-side via Cloudflare Edge"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 font-mono text-[10px] tracking-wider uppercase"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>
                    {edgeStatus.aiConfigured ? "EDGE GEMINI · ZERO-LEAK" : "GROUNDED ENGINE · ZERO-LEAK"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetTerminal}
                  title="Reset Terminal Session"
                  aria-label="Reset Terminal"
                  className="px-2.5 py-1.5 text-xs font-mono text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg border border-white/15 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMiniBrainOpen(false)}
                  aria-label="Close Mini Brain"
                  className="p-2 sm:p-2.5 bg-white/10 hover:bg-white/15 text-gray-200 hover:text-white rounded-full transition-colors flex-shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>

            {/* Chat Window (isolated internal scroll container — never scrolls outer page) */}
            <div
              ref={chatScrollRef}
              className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5 flex flex-col bg-[#060914]"
            >
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] sm:max-w-[82%] rounded-xl sm:rounded-2xl px-4 sm:px-5 py-3.5 ${
                        msg.sender === "user"
                          ? "bg-brand-cyan/15 border border-brand-cyan/35 text-white"
                          : "bg-[#11162a] border border-white/12 text-gray-100"
                      }`}
                    >
                      {msg.sender === "system" && (
                        <div className="flex items-center gap-2 mb-2">
                          {msg.isAi ? (
                            <>
                              <Cpu className="w-3.5 h-3.5 text-brand-cyan" />
                              <span className="font-mono text-[10px] tracking-widest uppercase text-brand-cyan font-semibold">
                                {msg.engineLabel || "Edge Gemini Neural Engine"}
                              </span>
                            </>
                          ) : (
                            <>
                              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="font-mono text-[10px] tracking-widest uppercase text-emerald-300/90 font-semibold">
                                {msg.engineLabel || "Obsidian Terminal"}
                              </span>
                            </>
                          )}
                        </div>
                      )}
                      <div className="text-sm sm:text-base leading-relaxed break-words">{msg.text}</div>
                    </div>
                  </motion.div>
                ))}

                {isThinking && (
                  <motion.div
                    key="thinking"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start"
                  >
                    <div className="max-w-[88%] sm:max-w-[82%] rounded-xl sm:rounded-2xl px-4 sm:px-5 py-3.5 bg-[#11162a] border border-brand-cyan/35 text-gray-100">
                      <div className="flex items-center gap-2 mb-1.5 text-brand-cyan">
                        <Cpu className="w-3.5 h-3.5 animate-spin text-brand-cyan" />
                        <span className="font-mono text-[10px] tracking-widest uppercase font-semibold">
                          EDGE NEURAL GATEWAY
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-mono text-gray-200">
                        <span className="inline-block w-2 h-2 rounded-full bg-brand-cyan animate-ping" />
                        <span className="animate-pulse">Synthesizing grounded portfolio response...</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Prompts */}
            <div className="px-4 sm:px-6 py-3 border-t border-white/10 bg-[#0a0e1d] flex overflow-x-auto gap-2 hide-scrollbar shrink-0">
              {assistantPrompts.map((prompt) => (
                <button
                  key={prompt.id}
                  type="button"
                  disabled={isThinking}
                  onClick={() => handleSend(prompt.text)}
                  className="text-xs font-mono px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.04] text-gray-200 hover:text-white hover:border-brand-cyan/50 hover:bg-brand-cyan/10 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {prompt.text}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0c1022] shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(inputVal);
                }}
                className="relative flex items-center"
              >
                <span className="absolute left-4 font-mono text-brand-cyan hidden sm:block">~&gt;</span>
                <input
                  type="text"
                  value={inputVal}
                  maxLength={800}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder={isThinking ? "Querying secure edge gateway..." : "Ask in English, Marathi, or Hindi (or type 'help')..."}
                  disabled={isThinking}
                  aria-label="Query input"
                  className="w-full bg-[#060914] border border-white/15 rounded-xl py-3 sm:py-3.5 pl-4 sm:pl-12 pr-12 focus:outline-none focus:border-brand-cyan/60 focus:ring-1 focus:ring-brand-cyan/50 text-white placeholder-gray-400 font-mono text-sm transition-colors disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!inputVal.trim() || isThinking}
                  aria-label="Send message"
                  className="absolute right-2 p-2.5 text-brand-cyan hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
