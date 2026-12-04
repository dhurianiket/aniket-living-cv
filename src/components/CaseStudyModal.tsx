import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAppState } from "../AppStateContext";
import {
  X,
  ExternalLink,
  ShieldCheck,
  Database,
  Cpu,
  Terminal,
  Network,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Play,
  Pause,
  SkipForward,
  Lock,
  Compass,
} from "lucide-react";

export function CaseStudyModal() {
  const { isCaseStudyOpen, setCaseStudyOpen, caseStudyTopic, setCaseStudyTopic, reduceMotion } = useAppState();
  const [activeTab, setActiveTab] = useState<"product" | "playbook">("product");
  const [selectedNode, setSelectedNode] = useState<string>("cdn");
  const [selectedAgent, setSelectedAgent] = useState<string>("ceo");

  // Interactive Simulator State
  const [simStep, setSimStep] = useState<number>(0);
  const [simLogs, setSimLogs] = useState<string[]>([
    "Ready. Click 'Initiate Auto Run' or 'Manual Tick' to simulate the pipeline.",
  ]);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Escape key close & scroll lock
  useEffect(() => {
    if (!isCaseStudyOpen) return;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCaseStudyOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCaseStudyOpen, setCaseStudyOpen]);

  // Aegis Simulation steps data (sanitized, zero internal IDs)
  const aegisSimSteps = [
    {
      log: "► POST /api/ai/generate [Authorization: Bearer <Firebase RS256 JWT>]",
      detail: "Cloudflare Edge Gateway verifies Firebase JWT signature via cached Google JWKs — zero client-side Gemini keys.",
    },
    {
      log: "► MODEL_ARMOR screen(prompt) -> status: PASS [PHI redaction & clinical boundary intact]",
      detail: "Prompt validated against clinical safety template and strict JSON schema constraints.",
    },
    {
      log: "► DISCOVERY_ENGINE search('HbA1c fasting glucose institutional guidelines')",
      detail: "Spotlight Clinical Protocol Search retrieves grounded medical reference ranges and citations.",
    },
    {
      log: "► VERTEX_AGENT_RUNTIME dispatch(agent: 'clinical-coordinator-01')",
      detail: "Coordinating Protocol Specialist, Literature Researcher (PubMed/Europe PMC), and Clinical Safety Officer.",
    },
    {
      log: "📡 Multi-Model Consensus: Gemini Flash + Claude (AWS Bedrock) + NVIDIA NIM -> CONVERGED",
      detail: "Cross-checking extracted biomarkers and RxNorm drug-to-drug interaction hazards.",
    },
    {
      log: "✓ SBAR 3-Tier Output synthesized -> Tier 1: Triage Radar | Tier 2: SBAR | Tier 3: Grounded Evidence",
      detail: "Deterministic schema check passed with zero ungrounded claims.",
    },
    {
      log: "🔒 Firestore write -> users/{uid}/reports/{docId} [DPDP per-user isolation enforced]",
      detail: "Encrypted user-isolated persistence completed; transient inference buffers cleared.",
    },
  ];

  // Deoyani OTT Simulation steps data (sanitized — zero internal Pull Zone or Library IDs)
  const deoyaniSimSteps = [
    {
      log: "► POST /api/rentals/checkout { movieId: 'bindhast-1999', plan: 'tvod_25_72h' }",
      detail: "Initiating Razorpay UPI order creation. Minting idempotent rental reference.",
    },
    {
      log: "► WEBHOOK razorpay.payment.captured [HMAC-SHA256: verified]",
      detail: "Webhook received with raw-body cryptographic signature verification. License written to Firestore.",
    },
    {
      log: "► GET /api/video/token?videoId=bindhast-1999 (TTL: 600s, IP-bound)",
      detail: "Minted ephemeral HMAC-SHA256 playback token locked strictly to the custom stream edge domain.",
    },
    {
      log: "📡 Shaka Player fetching encrypted HLS manifest from Bunny Stream Edge CDN...",
      detail: "MediaCage / Multi-DRM cbcs CENC verified. Audio tracks initialized: Marathi (mr-IN), Subtitles: WebVTT.",
    },
    {
      log: "► POST /api/session/heartbeat { device: 'macOS/Chrome', activeStreams: 1 }",
      detail: "Concurrency Slot 1/2 acquired in Cloud Firestore. Sliding heartbeat expiry set to +30s.",
    },
    {
      log: "► [Device 2] POST /api/session/heartbeat { device: 'Android/Capacitor', activeStreams: 2 }",
      detail: "Concurrency Slot 2/2 acquired. Native Android FLAG_SECURE initialized against screen capture.",
    },
    {
      log: "⚠ [Device 3 Attempt] POST /api/session/heartbeat -> HTTP 409 CONCURRENCY_CEILING_REACHED",
      detail: "Hard limit of 2 simultaneous devices enforced! 3rd device blocked with graceful prompt.",
    },
    {
      log: "⏱ [Device 1 Backgrounded] VisibilityChange: hidden -> Heartbeat halted, slot 1 released",
      detail: "Concurrency slot freed cleanly with app-switcher privacy blanking. Device 3 unblocked.",
    },
  ];

  // Anamika Tours Simulation steps data (sanitized — zero supplier cost or internal IDs)
  const anamikaSimSteps = [
    {
      log: "► POST https://api.anamikatours.com/api/concierge { lang: 'mr', hub: 'Mumbai', prompt: 'Senior-friendly Char Dham' }",
      detail: "Cloudflare Edge Worker validates strict CORS origin, IP rate limit, and Zod input schema.",
    },
    {
      log: "► EDGE_GEMINI_PROXY [header: x-goog-api-key (server secret)] -> structured JSON mode",
      detail: "Server-side Gemini inference maps request strictly to verified Anamika Tours 3-pillar catalog.",
    },
    {
      log: "✓ Verified Itinerary Synthesized: Senior-Comfort Char Dham (Elevator stays, Pure-Veg/Jain, calm pacing)",
      detail: "Validated against strict Zod response schema; zero unverified hallucinations or hidden optionals.",
    },
    {
      log: "► PRICING_ENGINE calculate({ baseInr, gst: '5%', overseasTcs: '0% Domestic' })",
      detail: "Transparent tabular INR breakdown rendered with explicit tax clarity.",
    },
    {
      log: "► TRIP_ROOM sync { room: 'Family-Pilgrimage-2026', votes: 6, dietary: 'Pure Veg & Jain' }",
      detail: "Collaborative Family Trip Room updates consensus shortlist in real time.",
    },
    {
      log: "🔒 FIRST-PARTY AUTH PROXY: anamikatours.com/__/auth/action -> India DPDP Traveler Vault",
      detail: "Custom-domain auth reverse proxy keeps cookies first-party and isolates traveler PII strictly per user.",
    },
  ];

  const currentSimSteps =
    caseStudyTopic === "deoyani"
      ? deoyaniSimSteps
      : caseStudyTopic === "anamika"
        ? anamikaSimSteps
        : aegisSimSteps;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isSimulating && !isPaused) {
      if (simStep < currentSimSteps.length) {
        timer = setTimeout(() => {
          setSimLogs((prev) => [...prev, currentSimSteps[simStep].log, `✔ ${currentSimSteps[simStep].detail}`]);
          setSimStep((prev) => prev + 1);
        }, reduceMotion ? 150 : 1400);
      } else {
        setIsSimulating(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isSimulating, isPaused, simStep, reduceMotion, currentSimSteps]);

  useEffect(() => {
    setSimStep(0);
    setIsSimulating(false);
    setIsPaused(false);
    setSimLogs([
      caseStudyTopic === "deoyani"
        ? "Ready. Click 'Initiate Auto Run' to simulate the Bunny CDN & DRM concurrency loop."
        : caseStudyTopic === "anamika"
          ? "Ready. Click 'Initiate Auto Run' to simulate the Anamika Tours Edge AI Concierge & DPDP flow."
          : "Ready. Click 'Initiate Auto Run' to simulate the Aegis Health AI v2.1 clinical edge pipeline.",
    ]);
    setSelectedNode(caseStudyTopic === "deoyani" ? "cdn" : caseStudyTopic === "anamika" ? "spa" : "edge");
  }, [caseStudyTopic]);

  const handleRunSimulation = () => {
    setSimStep(0);
    setSimLogs([
      caseStudyTopic === "deoyani"
        ? "[STREAM SYSTEM INIT] Booting Bunny Stream CDN & DRM Concurrency Orchestrator..."
        : caseStudyTopic === "anamika"
          ? "[TRAVEL EDGE INIT] Booting Anamika Tours Cloudflare Edge Concierge..."
          : "[CLINICAL EDGE INIT] Booting Aegis Health AI v2.1 Zero-Leak Multi-Agent Pipeline...",
    ]);
    setIsSimulating(true);
    setIsPaused(false);
  };

  const handlePauseSimulation = () => setIsPaused(true);
  const handleResumeSimulation = () => setIsPaused(false);

  const handleSingleStep = () => {
    if (simStep >= currentSimSteps.length) {
      setSimStep(0);
      setSimLogs(["[MANUAL TICK RESET] Ready for step-by-step execution."]);
      setIsSimulating(true);
      setIsPaused(true);
      return;
    }
    if (!isSimulating) {
      setSimStep(0);
      setSimLogs(["[MANUAL STEP MODE] Initialized pipeline trace."]);
      setIsSimulating(true);
      setIsPaused(true);
    }
    setSimLogs((prev) => [...prev, currentSimSteps[simStep].log, `✔ ${currentSimSteps[simStep].detail}`]);
    setSimStep((prev) => prev + 1);
  };

  // Aegis Health AI v2.1 Architecture Nodes (sanitized public architecture)
  const aegisNodes: Record<string, { title: string; subtitle: string; desc: string; role: string }> = {
    edge: {
      title: "Cloudflare Edge Gateway",
      subtitle: "Zero-Leak AI Proxy + RS256 JWT",
      desc: "Terminates all AI requests at the edge, cryptographically verifies Firebase ID tokens via Google JWKs, enforces rate limits, and holds all AI secrets server-side.",
      role: "Trust Boundary",
    },
    search: {
      title: "Discovery Engine",
      subtitle: "Spotlight Clinical Search (Cmd+K)",
      desc: "Google Cloud GenAI App Builder indexes institutional medical protocols and clinical reference ranges for instant grounded retrieval.",
      role: "Grounded RAG",
    },
    agents: {
      title: "Vertex AI Agent Runtime",
      subtitle: "Multi-Agent Clinical Coordinator",
      desc: "Orchestrates Protocol Specialist, Literature Researcher (PubMed/Europe PMC), and Clinical Safety Officer for emergency biomarker triage.",
      role: "Orchestrator",
    },
    consensus: {
      title: "Multi-Model Consensus",
      subtitle: "Gemini · Claude (Bedrock) · NVIDIA NIM",
      desc: "Routes extraction, deep clinical reasoning, and safety verification across Google Gemini, Anthropic Claude on AWS Bedrock, and NVIDIA NIM.",
      role: "Intelligence Hub",
    },
    rxnorm: {
      title: "NLM RxNorm Matrix",
      subtitle: "Visual Drug-to-Drug Safety Grid",
      desc: "Cross-checks active patient medications against U.S. National Library of Medicine RxNorm endpoints with color-coded severity alerts.",
      role: "Safety Matrix",
    },
    vault: {
      title: "DPDP Isolated Vault",
      subtitle: "Per-User Firestore & Storage",
      desc: "Strictly isolates medical records and reports per authenticated user under hardened Firebase Security Rules aligned with India's DPDP Act 2023.",
      role: "Data Isolation",
    },
  };

  // Deoyani OTT Architecture Nodes (sanitized — zero internal IDs or raw origin hostnames)
  const deoyaniNodes: Record<string, { title: string; subtitle: string; desc: string; role: string }> = {
    cdn: {
      title: "Bunny Stream CDN",
      subtitle: "Dedicated Encrypted Edge Delivery",
      desc: "High-throughput adaptive HLS/DASH delivery mapped to a custom edge CNAME with sub-second time-to-first-frame across Tier 2/3 Indian networks.",
      role: "Video Delivery",
    },
    signer: {
      title: "Ephemeral HMAC Signer",
      subtitle: "Zero-Trust Tokens (10m TTL)",
      desc: "Dynamically mints short-lived HMAC-SHA256 playback URLs bound to user IP and referrer domains to eliminate video link scraping.",
      role: "Playback Auth",
    },
    drm: {
      title: "Shaka Multi-DRM Engine",
      subtitle: "Widevine L1/L3 & FairPlay (AES-128 cbcs)",
      desc: "Hardware-level content encryption with MediaCage ClearKey, protecting banner films from stream ripping and screen recorders.",
      role: "Anti-Piracy",
    },
    payments: {
      title: "Razorpay TVOD Gateway",
      subtitle: "₹25/72hr TVOD & VIP Passes",
      desc: "Processes instantaneous UPI & card rentals with raw-body HMAC-SHA256 webhook signature verification and Cloud Firestore idempotent reconciliation.",
      role: "Monetization",
    },
    heartbeat: {
      title: "Concurrency Mutex Engine",
      subtitle: "30s Sliding-Window Heartbeat",
      desc: "Tracks active stream heartbeats across sessions, enforcing a strict 2-device ceiling per ticket with app-switcher auto-blanking.",
      role: "Session Control",
    },
    ai: {
      title: "Multilingual Studio AI",
      subtitle: "Google Cloud / Gemini Concierge",
      desc: "Conversational concierge in Marathi, Hindi, and English providing studio trivia, film discovery, and semantic catalog search.",
      role: "AI Intelligence",
    },
  };

  // Anamika Tours Architecture Nodes (sanitized — zero internal pricing/supplier details)
  const anamikaNodes: Record<string, { title: string; subtitle: string; desc: string; role: string }> = {
    spa: {
      title: "Quiet-Luxury SPA",
      subtitle: "React 19 + Vite + Tailwind v4",
      desc: "Editorial travel frontend hosted on Cloudflare Pages (~180 KB initial JS) featuring GSAP/Lenis smooth motion, MapLibre maps, and custom Blender 3D diorama assets.",
      role: "Frontend UX",
    },
    worker: {
      title: "Cloudflare Edge Worker",
      subtitle: "Zero-Leak API & Auth Reverse Proxy",
      desc: "Dedicated edge worker handling CORS allowlists, Zod schema validation, per-IP rate limiting, and first-party Firebase Auth reverse proxying.",
      role: "Edge Gateway",
    },
    concierge: {
      title: "Multilingual AI Concierge",
      subtitle: "English · Hindi/Hinglish · Marathi",
      desc: "Server-side Gemini structured JSON concierge recommending verified 3-pillar itineraries with Pure-Veg/Jain dining and senior-comfort pacing.",
      role: "AI Intelligence",
    },
    triproom: {
      title: "Family Trip Rooms",
      subtitle: "Collaborative Group Shortlisting",
      desc: "Multi-generational family & friend squads vote on destinations, align dietary tags, and synthesize AI consensus itineraries together.",
      role: "Collaboration",
    },
    pricing: {
      title: "Transparent Tax Math",
      subtitle: "Tabular INR + GST / Claimable TCS",
      desc: "Shows clean Indian-locale INR totals with zero forced optionals, explicit 5% GST, and claimable overseas TCS explanations.",
      role: "Trust Engine",
    },
    dpdp: {
      title: "DPDP Traveler Vault",
      subtitle: "Per-User Firestore Isolation",
      desc: "Hardened Firestore Security Rules & CI secret guards isolating traveler inquiries and preferences with zero secret leakage.",
      role: "Privacy Vault",
    },
  };

  // Aegis Specialist Agent Network (illustrative handles — zero raw internal UUIDs)
  const agentNetwork: Record<string, { role: string; handle: string; model: string; provider: string; details: string; color: string }> = {
    ceo: {
      role: "Clinical Research Coordinator",
      handle: "agent-clinical-coordinator",
      model: "Gemini Flash / Pro",
      provider: "Google Cloud Vertex AI",
      details: "Synthesizes patient queries, delegates parallel lookups across specialist agents, and assembles progressive 3-Tier SBAR clinical briefings.",
      color: "border-brand-cyan text-brand-cyan",
    },
    protocol: {
      role: "Protocol Specialist",
      handle: "agent-protocol-rag",
      model: "Discovery Engine + Gemini",
      provider: "Google Cloud GenAI",
      details: "Queries indexed medical guidelines and institutional biomarker reference ranges with traceable citation match scores.",
      color: "border-brand-violet text-brand-violet",
    },
    safety: {
      role: "Clinical Safety Officer",
      handle: "agent-safety-triage",
      model: "Claude (Bedrock Mantle)",
      provider: "AWS Activate",
      details: "Evaluates critical biomarker thresholds and RxNorm drug interactions, triggering immediate red-flag emergency triage alerts and dosing guardrails.",
      color: "border-brand-amber text-brand-amber",
    },
    literature: {
      role: "Biomedical Literature Analyst",
      handle: "agent-biomed-research",
      model: "Llama 3.3 70B",
      provider: "NVIDIA NIM (Inception)",
      details: "Searches peer-reviewed clinical literature (PubMed, Europe PMC) for mechanisms of action and evidence-backed context.",
      color: "border-emerald-400 text-emerald-400",
    },
  };

  return (
    <AnimatePresence>
      {isCaseStudyOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center sm:p-8 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="System Architecture Case Study Manual"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCaseStudyOpen(false)}
            className="fixed inset-0 bg-[#03040b]/88 backdrop-blur-md"
          />

          <motion.div
            initial={reduceMotion ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            className="relative z-10 w-full max-w-5xl h-[90dvh] sm:max-h-[90dvh] overflow-hidden border border-white/15 rounded-t-3xl sm:rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.85)] bg-[#080b18] flex flex-col"
          >
            {/* Header Sticky */}
            <div className="sticky top-0 z-20 px-5 sm:px-10 py-5 sm:py-6 border-b border-white/10 bg-brand-black/95 backdrop-blur-md flex flex-col sm:flex-row justify-between sm:items-center shrink-0 gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-mono text-[10px] tracking-widest text-brand-cyan uppercase bg-brand-cyan/10 px-2 py-0.5 rounded inline-block">
                    SYSTEM ARCHITECTURE MANUAL
                  </span>
                  <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded border border-white/5 text-[10px] font-mono">
                    <button
                      onClick={() => setCaseStudyTopic("aegis")}
                      className={`px-2.5 py-0.5 rounded transition-all cursor-pointer ${caseStudyTopic === "aegis" ? "bg-brand-violet text-white font-bold" : "text-gray-400 hover:text-white"}`}
                    >
                      Aegis AI
                    </button>
                    <button
                      onClick={() => setCaseStudyTopic("deoyani")}
                      className={`px-2.5 py-0.5 rounded transition-all cursor-pointer ${caseStudyTopic === "deoyani" ? "bg-[#D4AF37] text-black font-bold" : "text-gray-400 hover:text-white"}`}
                    >
                      Deoyani OTT
                    </button>
                    <button
                      onClick={() => setCaseStudyTopic("anamika")}
                      className={`px-2.5 py-0.5 rounded transition-all cursor-pointer ${caseStudyTopic === "anamika" ? "bg-emerald-400 text-black font-bold" : "text-gray-400 hover:text-white"}`}
                    >
                      Anamika Tours
                    </button>
                  </div>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
                  {caseStudyTopic === "deoyani" ? (
                    <>
                      Deoyani Movies OTT <span className="text-[#D4AF37] font-mono text-xs font-normal">v2.4 Live</span>
                    </>
                  ) : caseStudyTopic === "anamika" ? (
                    <>
                      Anamika Tours <span className="text-emerald-400 font-mono text-xs font-normal">Live Edge AI</span>
                    </>
                  ) : (
                    <>
                      Aegis Health AI <span className="text-brand-cyan font-mono text-xs font-normal">v2.1 Live Production</span>
                    </>
                  )}
                </h2>
              </div>

              <div className="flex bg-white/5 p-1 rounded-lg border border-white/5 text-xs font-mono">
                <button
                  onClick={() => setActiveTab("product")}
                  className={`px-4 py-2 rounded-md font-medium transition-all cursor-pointer ${activeTab === "product" ? "bg-brand-cyan text-black" : "text-gray-400 hover:text-white"}`}
                >
                  {caseStudyTopic === "deoyani"
                    ? "Streaming Blueprint"
                    : caseStudyTopic === "anamika"
                      ? "Platform Blueprint"
                      : "Product Blueprint"}
                </button>
                <button
                  onClick={() => setActiveTab("playbook")}
                  className={`px-4 py-2 rounded-md font-medium transition-all flex items-center gap-1.5 cursor-pointer ${activeTab === "playbook" ? "bg-brand-violet text-white" : "text-gray-400 hover:text-white"}`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  {caseStudyTopic === "deoyani"
                    ? "DRM & Concurrency"
                    : caseStudyTopic === "anamika"
                      ? "Edge AI Playbook"
                      : "Clinical Agent Playbook"}
                </button>
              </div>

              <button
                onClick={() => setCaseStudyOpen(false)}
                aria-label="Close Case Study"
                className="absolute right-4 top-4 sm:static p-2.5 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Container */}
            <div className="flex-1 overflow-y-auto hide-scrollbar z-0 relative p-6 sm:p-10 space-y-12">

              {/* ============================================================ */}
              {/* DEOYANI MOVIES OTT: TAB 1 - STREAMING BLUEPRINT */}
              {/* ============================================================ */}
              {caseStudyTopic === "deoyani" && activeTab === "product" && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="w-full rounded-2xl bg-gradient-to-br from-[#130a10] via-brand-black to-[#08070b] border border-[#D4AF37]/20 p-8 sm:p-10 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-8 shadow-[0_0_50px_rgba(212,175,55,0.08)]">
                    <div className="space-y-4 max-w-2xl relative z-10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-[#D4AF37] uppercase bg-[#D4AF37]/10 px-2.5 py-1 rounded border border-[#D4AF37]/25 font-bold">
                          PRODUCTION BANNER OTT
                        </span>
                        <span className="text-gray-400 font-mono text-xs">deoyanimovies.com</span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                        Enterprise Web &amp; Mobile <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-amber-200 to-rose-400">OTT Streaming Player</span>
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm sm:text-base font-sans">
                        Architected and deployed the official streaming portal for <strong>Deoyani Movies Pvt Ltd</strong> (Managing Director: Matchindra Chate). Designed to monetize legendary Marathi cinema classics (<em>Bindhast</em>, <em>Chimani Pakhar</em>) alongside 2025 releases (<em>Matru Devo Bhavah</em>) with zero-piracy DRM and direct-to-consumer TVOD billing.
                      </p>
                    </div>

                    <div className="p-6 bg-black/60 rounded-xl border border-[#D4AF37]/30 text-center shrink-0 min-w-[220px] relative z-10">
                      <span className="text-gray-400 block tracking-widest uppercase text-[10px] font-mono">TVOD TICKET RATE</span>
                      <div className="text-3xl font-display font-extrabold text-[#D4AF37] mt-1">₹25</div>
                      <span className="text-gray-400 block text-[10px] font-mono mt-0.5">72-Hour Cinema Access</span>
                      <a
                        href="https://www.deoyanimovies.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-amber-500 text-black font-semibold rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 transition-all hover:brightness-110 shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                      >
                        Launch Portal <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="glass-panel p-8 rounded-xl border-t-2 border-t-red-500">
                      <h3 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                        <AlertCircle className="text-red-400 w-5 h-5" /> The Aggregator Dilemma
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm">
                        Traditional film production houses lose 50–70% of digital revenues to third-party streaming aggregators. Unprotected embeds invite rapid piracy, and lack of direct payment infrastructure prevents independent filmmakers from owning their audience.
                      </p>
                    </div>
                    <div className="glass-panel p-8 rounded-xl border-t-2 border-t-[#D4AF37]">
                      <h3 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                        <CheckCircle2 className="text-[#D4AF37] w-5 h-5" /> Direct Theatrical TVOD
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm">
                        Engineered a direct-to-consumer OTT streaming platform with Bunny Stream encrypted CDN delivery, live Razorpay TVOD monetization, zero-trust expiring HMAC tokens, and Widevine/FairPlay cbcs CENC DRM — capturing 100% of direct ticket sales with sub-second video start times.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-display text-2xl font-bold flex items-center gap-3">
                      <Database className="text-[#D4AF37]" /> Core Technical Stack
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: "Frontend Web", value: "React 19 + Vite + Tailwind" },
                        { label: "Video Delivery", value: "Bunny Stream Encrypted CDN" },
                        { label: "DRM Security", value: "Widevine L1/L3 & FairPlay" },
                        { label: "Monetization", value: "Razorpay TVOD + Webhook HMAC" },
                        { label: "Database", value: "Cloud Firestore (Idempotent)" },
                        { label: "AI Concierge", value: "Google Cloud Gemini AI" },
                        { label: "Mobile Native", value: "Capacitor (FLAG_SECURE)" },
                        { label: "Hosting / Edge", value: "Firebase Hosting + Cloudflare" },
                      ].map((item, i) => (
                        <div key={i} className="p-4 bg-white/5 rounded-lg border border-white/5">
                          <div className="text-xs font-mono text-gray-500 mb-1">{item.label}</div>
                          <div className="text-sm font-medium text-white">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 blur-[100px] rounded-full" />
                    <h3 className="font-display text-2xl font-bold mb-6 flex items-center gap-3 relative z-10">
                      <ShieldCheck className="text-[#D4AF37]" /> Key Engineering Battles Won
                    </h3>
                    <ul className="space-y-4 relative z-10">
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-[#D4AF37] mt-2 shrink-0 shadow-[0_0_8px_#D4AF37]" />
                        <div>
                          <strong className="text-white block mb-1">Zero-Trust Ephemeral HMAC Playback (Anti-Piracy):</strong>
                          <span className="text-gray-400 text-sm">Direct origin HLS URLs are never exposed. Ephemeral HMAC-SHA256 playback tokens with 10-minute TTLs are minted on-demand, locking streams strictly to the authorized edge domain and invalidating rip scripts.</span>
                        </div>
                      </li>
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-[#D4AF37] mt-2 shrink-0 shadow-[0_0_8px_#D4AF37]" />
                        <div>
                          <strong className="text-white block mb-1">30s Sliding-Window Concurrency Heartbeat:</strong>
                          <span className="text-gray-400 text-sm">Hard-limited active sessions to 2 concurrent devices per ticket. Clients dispatch 30s heartbeats; any 3rd simultaneous stream is instantly blocked, and mobile app-switchers trigger automatic privacy blanking.</span>
                        </div>
                      </li>
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-[#D4AF37] mt-2 shrink-0 shadow-[0_0_8px_#D4AF37]" />
                        <div>
                          <strong className="text-white block mb-1">Mobile-First Cellular Data-Saver Engine:</strong>
                          <span className="text-gray-400 text-sm">Engineered Indian Cellular Data-Saver Mode capping streams at 480p (~220 MB/hr) with a 1.5s fast-startup buffer, double-tap seek (±10s), and pinch-to-fill aspect toggles.</span>
                        </div>
                      </li>
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-[#D4AF37] mt-2 shrink-0 shadow-[0_0_8px_#D4AF37]" />
                        <div>
                          <strong className="text-white block mb-1">Multilingual Studio AI Concierge:</strong>
                          <span className="text-gray-400 text-sm">Integrated a multilingual AI conversational concierge responding in Marathi, Hindi, and English for studio trivia, film background, and semantic catalog discovery.</span>
                        </div>
                      </li>
                    </ul>
                  </div>

                  <div className="text-center py-4">
                    <a
                      href="https://www.deoyanimovies.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#D4AF37] text-black font-semibold rounded-md hover:bg-amber-400 transition-colors font-mono text-sm shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                    >
                      Visit Deoyani Movies OTT <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              )}

              {/* ============================================================ */}
              {/* DEOYANI MOVIES OTT: TAB 2 - DRM & CONCURRENCY PLAYBOOK */}
              {/* ============================================================ */}
              {caseStudyTopic === "deoyani" && activeTab === "playbook" && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="glass-panel p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#D4AF37]/10 via-transparent to-brand-cyan/5 relative overflow-hidden">
                    <div className="absolute right-0 top-0 text-[10vw] font-bold text-white/5 font-mono select-none pointer-events-none translate-x-10 -translate-y-5">
                      DRM
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3 flex items-center gap-2">
                      <Lock className="text-[#D4AF37] w-6 h-6" /> Zero-Trust DRM &amp; Concurrency Engine
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                      How Deoyani Movies OTT shields theatrical films against ripping and credential sharing using <strong>ephemeral HMAC token minting</strong>, <strong>Shaka Multi-DRM cbcs CENC</strong>, and <strong>30-second sliding-window session heartbeats</strong>.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row justify-between md:items-end gap-2">
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                          <Network className="text-[#D4AF37] w-5 h-5" /> Video Pipeline Topology
                        </h3>
                        <p className="text-xs font-mono text-gray-500">Click a node below to inspect its operational task</p>
                      </div>
                      <span className="font-mono text-[10px] text-[#D4AF37] border border-[#D4AF37]/30 px-2 py-0.5 rounded tracking-wider uppercase">
                        State: Protected
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-2 relative">
                      {Object.entries(deoyaniNodes).map(([key, value]) => {
                        const isSelected = selectedNode === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setSelectedNode(key)}
                            className={`p-4 rounded-xl text-left border transition-all duration-300 relative cursor-pointer ${
                              isSelected
                                ? "bg-[#D4AF37]/15 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.3)] scale-[1.03]"
                                : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10"
                            }`}
                          >
                            <span className="block font-mono text-[10px] text-gray-500 uppercase tracking-widest leading-none mb-1">
                              {value.role}
                            </span>
                            <span className="font-display font-bold text-sm text-white block">
                              {value.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedNode}
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="p-6 bg-white/5 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6"
                      >
                        <div className="space-y-2">
                          <span className="font-mono text-[10px] text-[#D4AF37] bg-[#D4AF37]/10 px-2.5 py-1 rounded inline-block uppercase tracking-wider">
                            Selected Node: {deoyaniNodes[selectedNode]?.role || selectedNode}
                          </span>
                          <h4 className="font-display text-xl font-bold text-white">
                            {deoyaniNodes[selectedNode]?.subtitle}
                          </h4>
                          <p className="text-gray-300 text-sm leading-relaxed max-w-2xl">
                            {deoyaniNodes[selectedNode]?.desc}
                          </p>
                        </div>
                        <div className="p-4 bg-black/40 rounded-xl flex items-center justify-center border border-white/5 shrink-0 max-w-[200px]">
                          <span className="font-mono text-xs text-amber-200/70 text-center leading-normal">
                            Edge CDN: Referrer &amp; IP Locked
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Simulator */}
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                        <Terminal className="text-[#D4AF37] w-5 h-5" /> DRM &amp; Concurrency Heartbeat Simulator
                      </h3>
                      <p className="text-sm font-mono text-gray-400">
                        Observe ephemeral token minting and 2-device concurrency enforcement.
                      </p>
                    </div>

                    <div className="glass-panel rounded-2xl border-white/10 overflow-hidden flex flex-col font-mono text-xs bg-[#030308]">
                      <div className="bg-white/5 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                          <span className="text-gray-400 ml-2 font-mono text-[10px]">stream-auth-node: ~/deoyani-ott-gateway</span>
                        </div>
                        <span className="text-gray-500 text-[10px]">Edge CDN: Encrypted HLS</span>
                      </div>

                      <div className="p-6 h-[240px] overflow-y-auto space-y-2 select-text text-gray-300 text-[11px] leading-[1.5]">
                        {simLogs.map((log, index) => (
                          <p
                            key={index}
                            className={
                              log.startsWith("⚠")
                                ? "text-amber-400 font-bold"
                                : log.startsWith("►")
                                  ? "text-brand-cyan font-bold"
                                  : log.startsWith("[")
                                    ? "text-[#D4AF37] font-bold"
                                    : log.startsWith("✓") || log.startsWith("✔")
                                      ? "text-brand-green pl-4"
                                      : "text-gray-400 pl-4"
                            }
                          >
                            {log}
                          </p>
                        ))}
                      </div>

                      <div className="p-4 bg-white/5 border-t border-white/5 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="flex gap-2 text-[10px] text-gray-500">
                          <span>Progress: {simStep} / {currentSimSteps.length} Steps</span>
                          <span>|</span>
                          <span>Max Devices: 2</span>
                        </div>
                        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => {
                              setSimStep(0);
                              setIsSimulating(false);
                              setIsPaused(false);
                              setSimLogs(["[LOGS FLUSHED] Waiting for activation."]);
                            }}
                            className="flex-1 sm:flex-initial px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg transition-colors border border-white/5 text-xs font-mono cursor-pointer"
                          >
                            Reset
                          </button>
                          {isSimulating ? (
                            isPaused ? (
                              <button onClick={handleResumeSimulation} className="flex-1 sm:flex-initial px-4 py-1.5 bg-brand-green/25 text-brand-green border border-brand-green/30 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 cursor-pointer">
                                <Play className="w-3.5 h-3.5" /> Resume
                              </button>
                            ) : (
                              <button onClick={handlePauseSimulation} className="flex-1 sm:flex-initial px-4 py-1.5 bg-brand-amber/20 text-brand-amber border border-brand-amber/30 rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 cursor-pointer">
                                <Pause className="w-3.5 h-3.5" /> Pause
                              </button>
                            )
                          ) : (
                            <button onClick={handleRunSimulation} className="flex-1 sm:flex-initial px-4 py-1.5 bg-[#D4AF37] hover:bg-amber-400 text-black rounded-lg text-xs font-semibold font-mono flex items-center justify-center gap-1.5 cursor-pointer">
                              <Play className="w-3.5 h-3.5" /> Initiate Auto Run
                            </button>
                          )}
                          <button onClick={handleSingleStep} className="flex-1 sm:flex-initial px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-brand-cyan rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 cursor-pointer">
                            <SkipForward className="w-3.5 h-3.5" /> Manual Tick ›
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ============================================================ */}
              {/* AEGIS HEALTH AI v2.1: TAB 1 - PRODUCT BLUEPRINT */}
              {/* ============================================================ */}
              {caseStudyTopic === "aegis" && activeTab === "product" && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="w-full rounded-2xl bg-gradient-to-br from-[#071521] via-brand-black to-[#120821] border border-brand-cyan/25 p-8 sm:p-10 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-8 shadow-[0_0_50px_rgba(0,240,255,0.08)]">
                    <div className="space-y-4 max-w-2xl relative z-10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[10px] text-emerald-400 uppercase bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-400/30 font-bold">
                          NVIDIA INCEPTION MEMBER
                        </span>
                        <span className="font-mono text-[10px] text-blue-400 uppercase bg-blue-500/10 px-2.5 py-1 rounded border border-blue-400/30 font-bold">
                          GOOGLE FOR STARTUPS
                        </span>
                        <span className="font-mono text-[10px] text-orange-400 uppercase bg-orange-500/10 px-2.5 py-1 rounded border border-orange-400/30 font-bold">
                          AWS ACTIVATE
                        </span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                        Clinical-Grade <span className="text-gradient-cyan">Multi-Agent Health Intelligence</span>
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm sm:text-base font-sans">
                        Live 24/7 at <strong>aegishealthai.co.in</strong>. Combines Google Cloud GenAI App Builder (Discovery Engine), Vertex AI Agent Runtime, multi-model clinical consensus (Gemini, Claude via AWS Bedrock, NVIDIA NIM), NLM RxNorm drug interaction checks, and a zero-leak Cloudflare Edge Gateway.
                      </p>
                    </div>

                    <div className="p-6 bg-black/60 rounded-xl border border-brand-cyan/30 text-center shrink-0 min-w-[220px] relative z-10">
                      <span className="text-gray-400 block tracking-widest uppercase text-[10px] font-mono">PLATFORM STATUS</span>
                      <div className="text-2xl font-display font-extrabold text-brand-cyan mt-1">v2.1 LIVE</div>
                      <span className="text-emerald-400 block text-[10px] font-mono mt-0.5">Online 24/7 · DPDP Aligned</span>
                      <a
                        href="https://aegishealthai.co.in"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 px-4 py-2 bg-brand-cyan text-black font-semibold rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 transition-all hover:brightness-110 shadow-[0_0_15px_rgba(0,240,255,0.25)]"
                      >
                        Launch Aegis AI <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="glass-panel p-8 rounded-xl border-t-2 border-t-brand-amber">
                      <h3 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                        <AlertCircle className="text-brand-amber w-5 h-5" /> The Problem
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm">
                        Medical lab reports are dense, fragmented across PDFs, and hard for patients and caregivers to track longitudinally. Unchecked general chatbots hallucinate clinical advice or leak sensitive patient context.
                      </p>
                    </div>
                    <div className="glass-panel p-8 rounded-xl border-t-2 border-t-brand-green">
                      <h3 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
                        <CheckCircle2 className="text-brand-green w-5 h-5" /> The Solution
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm">
                        3-Tier SBAR Progressive Disclosure (Triage Radar → Structured SBAR Handoff → Grounded Institutional Citations) backed by Spotlight Protocol Search (`Cmd+K`), visual RxNorm drug-interaction matrices, and zero-leak edge inference.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-display text-2xl font-bold flex items-center gap-3">
                      <Database className="text-brand-violet" /> Production Architecture &amp; Stack
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: "Frontend SPA", value: "React 19 + Vite + Pretext" },
                        { label: "Edge Gateway", value: "Cloudflare Worker + RS256 JWT" },
                        { label: "Grounded Search", value: "Google Cloud Discovery Engine" },
                        { label: "Multi-Agent AI", value: "Vertex AI · Gemini · Claude · NIM" },
                        { label: "Drug Safety", value: "U.S. NLM RxNorm Matrix" },
                        { label: "Data Isolation", value: "Firebase Auth & Firestore (DPDP)" },
                        { label: "Security Gates", value: "GitGuardian + Bundle Env Guard" },
                        { label: "Cloud Backing", value: "NVIDIA Inception · GCP · AWS" },
                      ].map((item, i) => (
                        <div key={i} className="p-4 bg-white/5 rounded-lg border border-white/5">
                          <div className="text-xs font-mono text-gray-500 mb-1">{item.label}</div>
                          <div className="text-sm font-medium text-white">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/10 blur-[100px] rounded-full" />
                    <h3 className="font-display text-2xl font-bold mb-6 flex items-center gap-3 relative z-10">
                      <ShieldCheck className="text-brand-cyan" /> Key Engineering Milestones
                    </h3>
                    <ul className="space-y-4 relative z-10">
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-brand-cyan mt-2 shrink-0" />
                        <div>
                          <strong className="text-white block mb-1">Zero-Client-Secret Edge AI Gateway:</strong>
                          <span className="text-gray-400 text-sm">All Gemini, Bedrock, and NVIDIA NIM keys remain strictly server-side on Cloudflare Workers; browsers authenticate solely via cryptographically verified Firebase RS256 ID tokens.</span>
                        </div>
                      </li>
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-brand-cyan mt-2 shrink-0" />
                        <div>
                          <strong className="text-white block mb-1">3-Tier SBAR &amp; Clinical Safety Guardrails:</strong>
                          <span className="text-gray-400 text-sm">Separates rapid triage badges from structured clinician handoffs and expandable source citations, paired with patient-dosing output guards and NLM RxNorm interaction checks.</span>
                        </div>
                      </li>
                      <li className="flex gap-4 items-start">
                        <span className="w-2 h-2 rounded-full bg-brand-cyan mt-2 shrink-0" />
                        <div>
                          <strong className="text-white block mb-1">Zero-Layout-Shift Performance &amp; Accessibility:</strong>
                          <span className="text-gray-400 text-sm">Uses canvas-backed text measurement (`@chenglou/pretext`) and virtualized lists for smooth rendering of dense clinical timelines and lab comparisons.</span>
                        </div>
                      </li>
                    </ul>
                  </div>
                </motion.div>
              )}

              {/* ============================================================ */}
              {/* AEGIS HEALTH AI: TAB 2 - CLINICAL AGENT PLAYBOOK */}
              {/* ============================================================ */}
              {caseStudyTopic === "aegis" && activeTab === "playbook" && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="glass-panel p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-brand-violet/10 via-transparent to-brand-cyan/5 relative overflow-hidden">
                    <div className="absolute right-0 top-0 text-[10vw] font-bold text-white/5 font-mono select-none pointer-events-none translate-x-10 -translate-y-5">
                      AGENTS
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3 flex items-center gap-2">
                      <BookOpen className="text-brand-violet w-6 h-6" /> Multi-Agent Clinical Intelligence Playbook
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                      Instead of fragile single-prompt loops, Aegis Health AI v2.1 routes clinical reasoning across <strong>role-isolated specialist agents</strong> guarded by Cloudflare Edge JWT verification, Model Armor prompt screening, and multi-cloud consensus.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row justify-between md:items-end gap-2">
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                          <Network className="text-brand-violet w-5 h-5" /> Edge-to-Clinical Topology
                        </h3>
                        <p className="text-xs font-mono text-gray-500">Click a module to inspect its role in the trust boundary</p>
                      </div>
                      <span className="font-mono text-[10px] text-brand-cyan border border-brand-cyan/20 px-2 py-0.5 rounded tracking-wider uppercase">
                        Zero-Leak Verified
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-2">
                      {Object.entries(aegisNodes).map(([key, value]) => {
                        const isSelected = selectedNode === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setSelectedNode(key)}
                            className={`p-4 rounded-xl text-left border transition-all duration-300 cursor-pointer ${
                              isSelected
                                ? "bg-brand-violet/10 border-brand-violet shadow-[0_0_15px_rgba(138,43,226,0.3)] scale-[1.03]"
                                : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10"
                            }`}
                          >
                            <span className="block font-mono text-[10px] text-gray-500 uppercase tracking-widest leading-none mb-1">
                              {value.role}
                            </span>
                            <span className="font-display font-bold text-sm text-white block">
                              {value.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedNode}
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="p-6 bg-white/5 rounded-2xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6"
                      >
                        <div className="space-y-2">
                          <span className="font-mono text-[10px] text-brand-cyan bg-brand-cyan/10 px-2.5 py-1 rounded inline-block uppercase tracking-wider">
                            {aegisNodes[selectedNode]?.role || selectedNode}
                          </span>
                          <h4 className="font-display text-xl font-bold text-white">
                            {aegisNodes[selectedNode]?.subtitle}
                          </h4>
                          <p className="text-gray-300 text-sm leading-relaxed max-w-2xl">
                            {aegisNodes[selectedNode]?.desc}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Specialist Agents */}
                  <div className="space-y-6">
                    <h3 className="font-display text-2xl font-bold text-white">Specialized Clinical Agents</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-1 space-y-2">
                        {Object.entries(agentNetwork).map(([key, agent]) => (
                          <button
                            key={key}
                            onClick={() => setSelectedAgent(key)}
                            className={`w-full text-left p-3 rounded-xl border text-xs font-mono transition-all flex items-center justify-between cursor-pointer ${
                              selectedAgent === key
                                ? "bg-white/10 border-white/20 text-white"
                                : "bg-white/5 border-white/5 text-gray-400 hover:text-white"
                            }`}
                          >
                            <span>{agent.role}</span>
                          </button>
                        ))}
                      </div>
                      <div className="md:col-span-2 p-6 glass-panel rounded-2xl flex flex-col justify-between border-brand-violet/20">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <span className="font-mono text-[10px] text-gray-500 uppercase">SPECIALIST NODE</span>
                              <h4 className="font-display text-xl font-bold text-white leading-tight">
                                {(agentNetwork[selectedAgent] || agentNetwork.ceo).role}
                              </h4>
                            </div>
                            <span className={`text-[10px] font-mono px-3 py-1 rounded bg-black/40 border shrink-0 ${(agentNetwork[selectedAgent] || agentNetwork.ceo).color}`}>
                              {(agentNetwork[selectedAgent] || agentNetwork.ceo).handle}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 py-1.5 font-mono text-xs">
                            <div className="p-3 bg-black/40 rounded-lg">
                              <span className="text-gray-500 block text-[9px] uppercase">MODEL ENGINE</span>
                              <span className="text-white font-medium">{(agentNetwork[selectedAgent] || agentNetwork.ceo).model}</span>
                            </div>
                            <div className="p-3 bg-black/40 rounded-lg">
                              <span className="text-gray-500 block text-[9px] uppercase">CLOUD BACKBONE</span>
                              <span className="text-brand-cyan font-medium uppercase">{(agentNetwork[selectedAgent] || agentNetwork.ceo).provider}</span>
                            </div>
                          </div>
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {(agentNetwork[selectedAgent] || agentNetwork.ceo).details}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Aegis Simulator */}
                  <div className="space-y-6">
                    <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                      <Terminal className="text-brand-violet w-5 h-5" /> Clinical Edge Pipeline Simulator
                    </h3>
                    <div className="glass-panel rounded-2xl border-white/10 overflow-hidden flex flex-col font-mono text-xs bg-[#030308]">
                      <div className="bg-white/5 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                        <span className="text-gray-400 font-mono text-[10px]">edge-gateway: ~/aegis-clinical-runtime</span>
                        <span className="text-gray-500 text-[10px]">Multi-Cloud Consensus</span>
                      </div>
                      <div className="p-6 h-[240px] overflow-y-auto space-y-2 select-text text-gray-300 text-[11px] leading-[1.5]">
                        {simLogs.map((log, index) => (
                          <p
                            key={index}
                            className={
                              log.startsWith("►")
                                ? "text-brand-cyan font-bold"
                                : log.startsWith("[")
                                  ? "text-brand-violet font-bold"
                                  : log.startsWith("✓") || log.startsWith("✔") || log.startsWith("🔒")
                                    ? "text-brand-green pl-4"
                                    : "text-gray-400 pl-4"
                            }
                          >
                            {log}
                          </p>
                        ))}
                      </div>
                      <div className="p-4 bg-white/5 border-t border-white/5 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <span className="text-[10px] text-gray-500">Progress: {simStep} / {currentSimSteps.length} Steps</span>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => { setSimStep(0); setIsSimulating(false); setIsPaused(false); setSimLogs(["[RESET] Ready to simulate."]); }} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg border border-white/5 text-xs font-mono cursor-pointer">
                            Reset
                          </button>
                          {isSimulating ? (
                            isPaused ? (
                              <button onClick={handleResumeSimulation} className="px-4 py-1.5 bg-brand-green/25 text-brand-green border border-brand-green/30 rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"><Play className="w-3.5 h-3.5" /> Resume</button>
                            ) : (
                              <button onClick={handlePauseSimulation} className="px-4 py-1.5 bg-brand-amber/20 text-brand-amber border border-brand-amber/30 rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"><Pause className="w-3.5 h-3.5" /> Pause</button>
                            )
                          ) : (
                            <button onClick={handleRunSimulation} className="px-4 py-1.5 bg-brand-violet hover:bg-brand-violet/85 text-white rounded-lg text-xs font-semibold font-mono flex items-center gap-1.5 cursor-pointer"><Play className="w-3.5 h-3.5" /> Initiate Auto Run</button>
                          )}
                          <button onClick={handleSingleStep} className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-brand-cyan rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"><SkipForward className="w-3.5 h-3.5" /> Manual Tick ›</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ============================================================ */}
              {/* ANAMIKA TOURS: TAB 1 - PLATFORM BLUEPRINT */}
              {/* ============================================================ */}
              {caseStudyTopic === "anamika" && activeTab === "product" && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="w-full rounded-2xl bg-gradient-to-br from-[#071a15] via-brand-black to-[#141008] border border-emerald-400/25 p-8 sm:p-10 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-8 shadow-[0_0_50px_rgba(16,185,129,0.08)]">
                    <div className="space-y-4 max-w-2xl relative z-10">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400 uppercase bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-400/30 font-bold">
                          QUIET-LUXURY TRAVEL AI
                        </span>
                        <span className="text-gray-400 font-mono text-xs">anamikatours.com</span>
                      </div>
                      <h3 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                        Quiet Luxury. <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-[#D4AF37]">Indian Heart. Zero Surprises.</span>
                      </h3>
                      <p className="text-gray-300 leading-relaxed text-sm sm:text-base font-sans">
                        Architected a full-stack travel &amp; sacred pilgrimage platform for multi-generational Indian families and friend squads — pairing editorial quiet-luxury design with a multilingual <strong>English, Hindi &amp; Marathi Edge AI Concierge</strong>, collaborative Family Trip Rooms, and transparent INR/GST/TCS math.
                      </p>
                    </div>

                    <div className="p-6 bg-black/60 rounded-xl border border-emerald-400/30 text-center shrink-0 min-w-[220px] relative z-10">
                      <span className="text-gray-400 block tracking-widest uppercase text-[10px] font-mono">PRODUCTION EDGE</span>
                      <div className="text-2xl font-display font-extrabold text-emerald-400 mt-1">3 PILLARS</div>
                      <span className="text-gray-400 block text-[10px] font-mono mt-0.5">India · Pilgrimage · Global</span>
                      <a
                        href="https://anamikatours.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 px-4 py-2 bg-emerald-400 text-black font-semibold rounded-lg text-xs font-mono flex items-center justify-center gap-1.5 transition-all hover:brightness-110"
                      >
                        Visit Platform <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass-panel p-6 rounded-xl border-t-2 border-t-emerald-400">
                      <h4 className="font-display text-lg font-bold text-white mb-2">01 · India Beauty</h4>
                      <p className="text-gray-300 text-xs leading-relaxed">
                        Curated Kashmir, Kerala, Royal Rajasthan, Meghalaya, Andaman, Ladakh, and private Goa villa escapes with verified central hotels.
                      </p>
                    </div>
                    <div className="glass-panel p-6 rounded-xl border-t-2 border-t-[#D4AF37]">
                      <h4 className="font-display text-lg font-bold text-white mb-2">02 · Sacred Pilgrimage Luxury</h4>
                      <p className="text-gray-300 text-xs leading-relaxed">
                        Senior-comfort Char Dham, Ayodhya–Kashi–Prayagraj, Maharashtra Jyotirlinga, and Tirupati circuits with elevator-verified stays and Pure-Veg/Jain dining.
                      </p>
                    </div>
                    <div className="glass-panel p-6 rounded-xl border-t-2 border-t-brand-cyan">
                      <h4 className="font-display text-lg font-bold text-white mb-2">03 · Foreign Budget-Luxury</h4>
                      <p className="text-gray-300 text-xs leading-relaxed">
                        Smart-budget international escapes across Vietnam, Bali private pool villas, visa-free Kazakhstan &amp; Thailand, Baku, Georgia, Dubai/Abu Dhabi, and Sri Lanka.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-display text-2xl font-bold flex items-center gap-3">
                      <Database className="text-emerald-400" /> Core Technical Stack
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: "Frontend SPA", value: "React 19 + Vite + Tailwind v4" },
                        { label: "Edge AI Worker", value: "Cloudflare Workers + Zod" },
                        { label: "Spatial & 3D", value: "MapLibre GL + Cobe + Blender 3D" },
                        { label: "Motion Craft", value: "GSAP + Lenis + Motion" },
                        { label: "Multilingual AI", value: "Gemini (EN / HI / MR)" },
                        { label: "Auth & Vault", value: "First-Party Firebase Auth Proxy" },
                        { label: "Hosting & CDN", value: "Cloudflare Pages (~180 KB JS)" },
                        { label: "Security", value: "DPDP Vault + Zero-Leak CI Guard" },
                      ].map((item, i) => (
                        <div key={i} className="p-4 bg-white/5 rounded-lg border border-white/5">
                          <div className="text-xs font-mono text-gray-500 mb-1">{item.label}</div>
                          <div className="text-sm font-medium text-white">{item.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ============================================================ */}
              {/* ANAMIKA TOURS: TAB 2 - EDGE AI & SECURITY PLAYBOOK */}
              {/* ============================================================ */}
              {caseStudyTopic === "anamika" && activeTab === "playbook" && (
                <motion.div
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-12"
                >
                  <div className="glass-panel p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-transparent to-brand-cyan/5 relative overflow-hidden">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-3 flex items-center gap-2">
                      <Compass className="text-emerald-400 w-6 h-6" /> Edge AI &amp; First-Party Privacy Architecture
                    </h3>
                    <p className="text-gray-300 leading-relaxed text-sm md:text-base">
                      Built with strict separation between public frontend UI and server-side Edge Worker secrets — uniting multilingual Gemini itinerary generation, collaborative Trip Rooms, first-party Firebase Auth reverse proxying, and India DPDP-aligned traveler vaults.
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                      {Object.entries(anamikaNodes).map(([key, value]) => {
                        const isSelected = selectedNode === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setSelectedNode(key)}
                            className={`p-4 rounded-xl text-left border transition-all duration-300 cursor-pointer ${
                              isSelected
                                ? "bg-emerald-500/15 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)] scale-[1.03]"
                                : "bg-white/5 border-white/5 hover:bg-white/10"
                            }`}
                          >
                            <span className="block font-mono text-[10px] text-gray-500 uppercase tracking-widest leading-none mb-1">
                              {value.role}
                            </span>
                            <span className="font-display font-bold text-sm text-white block">
                              {value.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedNode}
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                        transition={{ duration: 0.2 }}
                        className="p-6 bg-white/5 rounded-2xl border border-white/10"
                      >
                        <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded inline-block uppercase tracking-wider mb-2">
                          {anamikaNodes[selectedNode]?.role || selectedNode}
                        </span>
                        <h4 className="font-display text-xl font-bold text-white mb-2">
                          {anamikaNodes[selectedNode]?.subtitle}
                        </h4>
                        <p className="text-gray-300 text-sm leading-relaxed max-w-2xl">
                          {anamikaNodes[selectedNode]?.desc}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Simulator */}
                  <div className="space-y-6">
                    <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                      <Terminal className="text-emerald-400 w-5 h-5" /> Multilingual Edge Concierge Simulator
                    </h3>
                    <div className="glass-panel rounded-2xl border-white/10 overflow-hidden flex flex-col font-mono text-xs bg-[#030308]">
                      <div className="bg-white/5 px-4 py-3 border-b border-white/5 flex items-center justify-between">
                        <span className="text-gray-400 font-mono text-[10px]">anamika-edge: ~/cloudflare-worker</span>
                        <span className="text-emerald-400 text-[10px]">Zero Client Secrets</span>
                      </div>
                      <div className="p-6 h-[240px] overflow-y-auto space-y-2 select-text text-gray-300 text-[11px] leading-[1.5]">
                        {simLogs.map((log, index) => (
                          <p
                            key={index}
                            className={
                              log.startsWith("►")
                                ? "text-brand-cyan font-bold"
                                : log.startsWith("[")
                                  ? "text-emerald-400 font-bold"
                                  : log.startsWith("✓") || log.startsWith("✔") || log.startsWith("🔒")
                                    ? "text-brand-green pl-4"
                                    : "text-gray-400 pl-4"
                            }
                          >
                            {log}
                          </p>
                        ))}
                      </div>
                      <div className="p-4 bg-white/5 border-t border-white/5 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <span className="text-[10px] text-gray-500">Progress: {simStep} / {currentSimSteps.length} Steps</span>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => { setSimStep(0); setIsSimulating(false); setIsPaused(false); setSimLogs(["[RESET] Ready to simulate."]); }} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg border border-white/5 text-xs font-mono cursor-pointer">
                            Reset
                          </button>
                          {isSimulating ? (
                            isPaused ? (
                              <button onClick={handleResumeSimulation} className="px-4 py-1.5 bg-brand-green/25 text-brand-green border border-brand-green/30 rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"><Play className="w-3.5 h-3.5" /> Resume</button>
                            ) : (
                              <button onClick={handlePauseSimulation} className="px-4 py-1.5 bg-brand-amber/20 text-brand-amber border border-brand-amber/30 rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"><Pause className="w-3.5 h-3.5" /> Pause</button>
                            )
                          ) : (
                            <button onClick={handleRunSimulation} className="px-4 py-1.5 bg-emerald-400 hover:bg-emerald-300 text-black rounded-lg text-xs font-semibold font-mono flex items-center gap-1.5 cursor-pointer"><Play className="w-3.5 h-3.5" /> Initiate Auto Run</button>
                          )}
                          <button onClick={handleSingleStep} className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-brand-cyan rounded-lg text-xs font-mono flex items-center gap-1.5 cursor-pointer"><SkipForward className="w-3.5 h-3.5" /> Manual Tick ›</button>
                        </div>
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
