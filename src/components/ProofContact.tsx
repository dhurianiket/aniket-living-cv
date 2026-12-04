import React, { useEffect, useRef, useState } from "react";
import {
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  Send,
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Award,
  Layers,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useContact } from "../hooks/useFirebase";
import { BrandProjectIcon } from "./TechIcon";
import { SpotlightCard } from "./SpotlightCard";
import { cn } from "../utils";

const WHATSAPP_NUMBER_DISPLAY = "+91 99693 30257";
const WHATSAPP_BASE_URL = "https://wa.me/919969330257";
const WHATSAPP_DEFAULT_LINK =
  "https://wa.me/919969330257?text=Hi%20Aniket%2C%20I%20visited%20your%20Living%20CV%20and%20would%20love%20to%20connect.";

const INQUIRY_TOPICS = [
  "Full-Stack AI Product",
  "Health Tech MVP",
  "OTT & DRM Architecture",
  "Creative & Video Production",
  "General Inquiry",
] as const;

type SubmitStatus =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; headline: string; detail: string; whatsappUrl: string }
  | { state: "error"; detail: string; whatsappUrl: string };

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function ProofContact() {
  const { submitContact } = useContact();

  const [topic, setTopic] = useState<string>("General Inquiry");
  const [senderName, setSenderName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<SubmitStatus>({ state: "idle" });
  const [copiedPhone, setCopiedPhone] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onSelectInquiry = (evt: Event) => {
      const detail = (evt as CustomEvent<{ topic?: string }>).detail;
      if (detail?.topic) {
        setTopic(detail.topic);
        window.setTimeout(() => {
          emailInputRef.current?.focus();
        }, 350);
      }
    };
    window.addEventListener("aniket:select-inquiry", onSelectInquiry);
    return () => window.removeEventListener("aniket:select-inquiry", onSelectInquiry);
  }, []);

  const buildWhatsappFallback = (rawEmail: string, rawMsg: string, rawTopic: string) => {
    const body = [
      `Hi Aniket! Reaching out via your Living CV (${rawTopic}).`,
      rawEmail ? `Email: ${rawEmail}` : "",
      rawMsg ? `Message: ${rawMsg.slice(0, 400)}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(body)}`;
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText("+919969330257");
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Silent bot trap
    if (honeypot.trim().length > 0) {
      setStatus({
        state: "success",
        headline: "Transmission received",
        detail: "Thank you for reaching out.",
        whatsappUrl: WHATSAPP_DEFAULT_LINK,
      });
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const trimmedName = senderName.trim();

    if (!EMAIL_RE.test(trimmedEmail)) {
      setStatus({
        state: "error",
        detail: "Please enter a valid email address so Aniket can reply.",
        whatsappUrl: buildWhatsappFallback(trimmedEmail, trimmedMessage, topic),
      });
      return;
    }

    if (trimmedMessage.length < 3) {
      setStatus({
        state: "error",
        detail: "Please include a brief message before transmitting.",
        whatsappUrl: buildWhatsappFallback(trimmedEmail, trimmedMessage, topic),
      });
      return;
    }

    setStatus({ state: "submitting" });

    const formattedArchiveMessage = [
      `[Topic: ${topic}]`,
      trimmedName ? `Name: ${trimmedName}` : "",
      trimmedMessage,
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappUrl = buildWhatsappFallback(trimmedEmail, trimmedMessage, topic);

    // Dual-channel live delivery:
    // 1. Cloud Firestore `contacts` collection (strictly validated by firestore.rules)
    // 2. FormSubmit AJAX email delivery to dhurianiket@gmail.com (zero page reload)
    const [firestoreResult, emailResult] = await Promise.allSettled([
      submitContact(trimmedEmail, formattedArchiveMessage),
      (async () => {
        const res = await fetch("https://formsubmit.co/ajax/dhurianiket@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: trimmedName || "Living CV Visitor",
            email: trimmedEmail,
            topic,
            message: trimmedMessage,
            _subject: `[Living CV · ${topic}] New inquiry from ${trimmedName || trimmedEmail}`,
            _honey: "",
          }),
          signal: AbortSignal.timeout(10_000),
        });
        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean | string;
          message?: string;
        };
        const ok = res.ok && (data.success === true || data.success === "true");
        return { ok, message: data.message || "" };
      })(),
    ]);

    const savedToFirestore =
      firestoreResult.status === "fulfilled" && firestoreResult.value === true;
    const emailDelivered =
      emailResult.status === "fulfilled" && emailResult.value.ok === true;
    const emailNotice =
      emailResult.status === "fulfilled" ? emailResult.value.message : "";

    if (emailDelivered && savedToFirestore) {
      setEmail("");
      setSenderName("");
      setMessage("");
      setStatus({
        state: "success",
        headline: "Message Delivered & Archived",
        detail:
          "Sent directly to dhurianiket@gmail.com and logged securely in Cloud Firestore. Expect a reply soon — or ping on WhatsApp for an immediate response.",
        whatsappUrl,
      });
      return;
    }

    if (emailDelivered) {
      setEmail("");
      setSenderName("");
      setMessage("");
      setStatus({
        state: "success",
        headline: "Email Sent to Aniket's Inbox",
        detail:
          "Delivered to dhurianiket@gmail.com. For real-time discussion, you can also continue directly on WhatsApp.",
        whatsappUrl,
      });
      return;
    }

    if (savedToFirestore) {
      setEmail("");
      setSenderName("");
      setMessage("");
      setStatus({
        state: "success",
        headline: "Saved to Secure Firestore Inbox",
        detail:
          emailNotice.toLowerCase().includes("activate")
            ? "Your message is safely stored in Aniket's Cloud Firestore inbox (email relay awaits one-time inbox activation). Tap below to also send instantly on WhatsApp."
            : "Your message is safely recorded in Aniket's Cloud Firestore inbox. Tap below if you also want an instant reply on WhatsApp.",
        whatsappUrl,
      });
      return;
    }

    setStatus({
      state: "error",
      detail:
        "Direct relay is temporarily unreachable from this network. Use the one-click WhatsApp button or direct email below so your note reaches Aniket immediately.",
      whatsappUrl,
    });
  };

  return (
    <section
      id="contact"
      className="relative py-28 sm:py-32 px-6 sm:px-12 xl:px-24 z-10 border-t border-white/5 bg-brand-black"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-16 items-start">
        {/* Left 5 cols — Sticky Proof of Execution + Direct WhatsApp Fast-Track Card (eliminates empty void) */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start space-y-6">
          <div>
            <div className="font-mono text-xs tracking-widest text-brand-violet uppercase mb-2">
              Verified Track Record
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Proof of <span className="text-gradient-violet">Execution</span>
            </h2>
            <p className="text-gray-300 font-sans text-sm sm:text-base mt-3 leading-relaxed">
              I believe in showing, not just telling. My work spans live zero-leak AI platforms, Multi-DRM OTT streaming, quiet-luxury travel engineering, and 4K theatrical post-production.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="glass-panel p-4 sm:p-5 rounded-xl border border-white/10 border-t-2 border-t-brand-cyan">
              <div className="flex items-center justify-between mb-2">
                <BrandProjectIcon brand="aegis" className="w-4 h-4" />
                <span className="text-[9px] font-mono text-brand-cyan uppercase">Production</span>
              </div>
              <div className="text-xl sm:text-2xl font-display font-bold text-white mb-0.5">LIVE v2.1</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">Aegis Health AI</div>
            </div>

            <div className="glass-panel p-4 sm:p-5 rounded-xl border border-white/10 border-t-2 border-t-[#D4AF37]">
              <div className="flex items-center justify-between mb-2">
                <BrandProjectIcon brand="deoyani" className="w-4 h-4" />
                <span className="text-[9px] font-mono text-[#D4AF37] uppercase">Live D2C</span>
              </div>
              <div className="text-xl sm:text-2xl font-display font-bold text-white mb-0.5">OTT DRM</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">Deoyani Movies</div>
            </div>

            <div className="glass-panel p-4 sm:p-5 rounded-xl border border-white/10 border-t-2 border-t-emerald-400">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-4 h-4 text-emerald-400" />
                <span className="text-[9px] font-mono text-emerald-400 uppercase">Verified</span>
              </div>
              <div className="text-xl sm:text-2xl font-display font-bold text-white mb-0.5">3x Backed</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">NVIDIA · Google · AWS</div>
            </div>

            <div className="glass-panel p-4 sm:p-5 rounded-xl border border-white/10 border-t-2 border-t-brand-violet">
              <div className="flex items-center justify-between mb-2">
                <Layers className="w-4 h-4 text-brand-violet" />
                <span className="text-[9px] font-mono text-brand-violet uppercase">Hybrid</span>
              </div>
              <div className="text-xl sm:text-2xl font-display font-bold text-white mb-0.5">5+ Yrs</div>
              <div className="text-[10px] sm:text-xs font-mono text-gray-400 uppercase tracking-wider">Creative &amp; Systems</div>
            </div>
          </div>

          {/* Direct WhatsApp Fast-Track Card */}
          <SpotlightCard accent="emerald" highlighted className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 shrink-0">
                  {/* @ts-ignore */}
                  <FaWhatsapp className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Fast-Track Direct Line
                  </div>
                  <div className="font-display text-lg font-bold text-white">WhatsApp Direct</div>
                </div>
              </div>
              <span className="font-mono text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-1 rounded-lg tabular-nums">
                {WHATSAPP_NUMBER_DISPLAY}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-4">
              Prefer instant messaging over email? Reach me directly on WhatsApp for hiring inquiries, AI product builds, OTT engineering, or creative collaborations.
            </p>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={WHATSAPP_DEFAULT_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                {/* @ts-ignore */}
                <FaWhatsapp className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={handleCopyPhone}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-200 font-mono text-xs transition-colors cursor-pointer"
                aria-label="Copy WhatsApp phone number"
              >
                {copiedPhone ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-gray-400" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </SpotlightCard>

          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.02] border border-white/10 text-xs font-mono">
            <span className="text-gray-400 uppercase tracking-wider">STATUS</span>
            <span className="flex items-center gap-2 text-brand-green font-semibold">
              <span className="w-2 h-2 rounded-full bg-brand-green" />
              AVAILABLE FOR OPPORTUNITIES
            </span>
          </div>
        </div>

        {/* Right 7 cols — Contact Hub + Verified Brand Links + Live Dual-Channel Form */}
        <div className="lg:col-span-7 lg:pl-10 lg:border-l border-white/10 space-y-8">
          <div>
            <div className="font-mono text-xs tracking-widest text-brand-cyan uppercase mb-2">
              Direct Channels &amp; Live Dispatch
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold mb-2">Initiate Contact</h3>
            <p className="text-gray-400 text-sm">
              Whether it&apos;s an AI platform, zero-leak edge architecture, OTT system, or creative campaign — let&apos;s build something resilient.
            </p>
          </div>

          {/* Highlighted Executive Resume Download */}
          <a
            href="/Aniket_Dhuri_Executive_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            download="Aniket_Dhuri_Executive_Resume.pdf"
            className="flex items-center gap-4 p-4 glass-panel rounded-xl hover:bg-[#D4AF37]/10 hover:border-[#D4AF37]/45 hover:shadow-[0_0_25px_rgba(212,175,55,0.2)] transition-[border-color,background-color,box-shadow] duration-200 group cursor-pointer border border-[#D4AF37]/30 bg-[#D4AF37]/5"
          >
            <div className="p-3 bg-[#D4AF37]/15 rounded-lg group-hover:bg-[#D4AF37]/25 transition-colors shrink-0">
              <FileText className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-white flex flex-wrap items-center gap-2">
                <span>Executive Resume (PDF)</span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[#D4AF37]/20 text-[#D4AF37] font-bold tracking-wider uppercase border border-[#D4AF37]/30">
                  UPDATED 2026
                </span>
              </div>
              <div className="text-xs font-mono text-gray-400 truncate">
                Download official 2-page print-ready Curriculum Vitae
              </div>
            </div>
            <Download className="w-4 h-4 text-[#D4AF37] ml-auto shrink-0" />
          </a>

          {/* Compact 2-column Grid of Verified Direct & Platform Links (Crisp Brand Icons) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={WHATSAPP_DEFAULT_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-emerald-500/25 hover:bg-emerald-500/10 hover:border-emerald-400/50 transition-[border-color,background-color] duration-200 group cursor-pointer"
            >
              <div className="p-2.5 bg-emerald-500/15 rounded-lg shrink-0">
                {/* @ts-ignore */}
                <FaWhatsapp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">WhatsApp</div>
                <div className="text-[11px] font-mono text-emerald-300 truncate">{WHATSAPP_NUMBER_DISPLAY}</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-emerald-400 transition-colors" />
            </a>

            <a
              href="mailto:dhurianiket@gmail.com"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-brand-cyan/5 hover:border-brand-cyan/35 transition-[border-color,background-color] duration-200 group"
            >
              <div className="p-2.5 bg-brand-cyan/10 rounded-lg shrink-0">
                <Mail className="w-4 h-4 text-brand-cyan" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">Email (Personal)</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">dhurianiket@gmail.com</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-brand-cyan transition-colors" />
            </a>

            <a
              href="mailto:aniket@aegishealthai.co.in"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-brand-violet/5 hover:border-brand-violet/35 transition-[border-color,background-color] duration-200 group"
            >
              <div className="p-2.5 bg-brand-violet/10 rounded-lg shrink-0">
                <Mail className="w-4 h-4 text-brand-violet" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">Email (Work)</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">aniket@aegishealthai.co.in</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-brand-violet transition-colors" />
            </a>

            <a
              href="https://www.linkedin.com/in/aniket-dhuri-273094225"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-[#0a66c2]/10 hover:border-[#0a66c2]/40 transition-[border-color,background-color] duration-200 group cursor-pointer"
            >
              <div className="p-2.5 bg-[#0a66c2]/15 rounded-lg shrink-0">
                <Linkedin className="w-4 h-4 text-[#0a66c2]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">LinkedIn</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">Connect professionally</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-[#0a66c2] transition-colors" />
            </a>

            <a
              href="https://github.com/dhurianiket"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-white/5 hover:border-white/30 transition-[border-color,background-color] duration-200 group cursor-pointer"
            >
              <div className="p-2.5 bg-white/10 rounded-lg shrink-0">
                <Github className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">GitHub</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">Source &amp; systems</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-white transition-colors" />
            </a>

            <a
              href="https://aegishealthai.co.in"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-brand-violet/10 hover:border-brand-violet/35 transition-[border-color,background-color] duration-200 group cursor-pointer"
            >
              <div className="p-2.5 bg-brand-violet/15 rounded-lg shrink-0">
                <BrandProjectIcon brand="aegis" className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">Aegis Health AI</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">NVIDIA Inception AI</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-brand-violet transition-colors" />
            </a>

            <a
              href="https://www.deoyanimovies.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-[#D4AF37]/10 hover:border-[#D4AF37]/35 transition-[border-color,background-color] duration-200 group cursor-pointer"
            >
              <div className="p-2.5 bg-[#D4AF37]/15 rounded-lg shrink-0">
                <BrandProjectIcon brand="deoyani" className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">Deoyani Movies OTT</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">Multi-DRM Streaming</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-[#D4AF37] transition-colors" />
            </a>

            <a
              href="https://anamikatours.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 p-3.5 glass-panel rounded-xl border border-white/10 hover:bg-emerald-500/10 hover:border-emerald-500/35 transition-[border-color,background-color] duration-200 group cursor-pointer"
            >
              <div className="p-2.5 bg-emerald-500/15 rounded-lg shrink-0">
                <BrandProjectIcon brand="anamika" className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">Anamika Tours</div>
                <div className="text-[11px] font-mono text-gray-400 truncate">Luxury AI Travel</div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-gray-500 ml-auto shrink-0 group-hover:text-emerald-400 transition-colors" />
            </a>
          </div>

          {/* Controlled Dual-Channel Direct Secure Message Form (Firestore + FormSubmit AJAX + WhatsApp Fallback) */}
          <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-white/10 bg-white/[0.02]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h4 className="font-mono text-xs tracking-widest text-brand-cyan uppercase flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-cyan" />
                Direct Secure Message
              </h4>
              <span className="text-[10px] font-mono text-gray-400">
                Dual-routed: Email Inbox + Cloud Firestore
              </span>
            </div>

            {/* Quick Inquiry Topic Selector */}
            <div className="flex flex-wrap gap-1.5 mb-4" role="group" aria-label="Inquiry topic">
              {INQUIRY_TOPICS.map((item) => {
                const selected = topic === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    aria-pressed={selected}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors cursor-pointer",
                      selected
                        ? "bg-brand-cyan/15 border-brand-cyan/45 text-brand-cyan"
                        : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/25"
                    )}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              {/* Anti-spam honeypot */}
              <input
                type="text"
                name="_honey"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  name="name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  aria-label="Your name (optional)"
                  placeholder="Your Name (optional)"
                  maxLength={120}
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-3.5 py-3 focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 text-white font-sans text-sm transition-colors"
                />
                <input
                  ref={emailInputRef}
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                  placeholder="your@email.com *"
                  maxLength={200}
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-3.5 py-3 focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 text-white font-sans text-sm transition-colors"
                />
              </div>

              <div>
                <textarea
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-label="Message content"
                  placeholder={`Tell me about your ${topic.toLowerCase()} goals, timeline, or role...`}
                  maxLength={5000}
                  required
                  className="w-full bg-black/50 border border-white/10 rounded-lg p-3.5 min-h-[110px] focus:outline-none focus:border-brand-cyan/50 focus:ring-1 focus:ring-brand-cyan/50 text-white font-sans text-sm transition-colors resize-y"
                />
              </div>

              {status.state === "success" && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-emerald-200 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300">
                        {status.headline}
                      </div>
                      <p className="text-xs text-gray-200 leading-relaxed">{status.detail}</p>
                    </div>
                  </div>
                  <a
                    href={status.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-mono text-xs transition-colors"
                  >
                    {/* @ts-ignore */}
                    <FaWhatsapp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Also Ping on WhatsApp ({WHATSAPP_NUMBER_DISPLAY})</span>
                  </a>
                </div>
              )}

              {status.state === "error" && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-rose-500/10 border border-rose-400/35 text-rose-200 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <p className="text-xs leading-relaxed">{status.detail}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={status.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-mono text-xs hover:bg-emerald-500/30 transition-colors"
                    >
                      {/* @ts-ignore */}
                      <FaWhatsapp className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Send via WhatsApp</span>
                    </a>
                    <a
                      href={`mailto:dhurianiket@gmail.com?subject=${encodeURIComponent(`Living CV Inquiry (${topic})`)}&body=${encodeURIComponent(message)}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-white font-mono text-xs hover:bg-white/15 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-brand-cyan" />
                      <span>Open Email App</span>
                    </a>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={status.state === "submitting"}
                className="flex items-center justify-center gap-2 w-full py-3.5 bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/40 rounded-lg font-mono text-xs font-bold uppercase tracking-widest hover:bg-brand-cyan/25 hover:shadow-[0_0_22px_rgba(0,240,255,0.22)] disabled:opacity-60 transition-[background-color,box-shadow,border-color] cursor-pointer"
              >
                {status.state === "submitting" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transmitting Securely...</span>
                  </>
                ) : (
                  <>
                    <span>Send Message</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
