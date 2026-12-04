import { useEffect, useState } from "react";
import { ShieldCheck, Lock, Wifi, WifiOff, RefreshCw, Sparkles, Sliders } from "lucide-react";
import { cn } from "../utils";

function AegisSandbox() {
  const presets = [
    {
      id: "warn",
      label: "HbA1c 6.9%",
      triage: "WARNING",
      triageClass: "text-brand-amber bg-brand-amber/15 border-brand-amber/35",
      sbar: "Situation: Elevated glycemic trajectory (+0.5% vs Q2). Assessment: Prediabetes -> early diabetes threshold; zero active RxNorm drug conflict detected.",
      citation: "ADA Standards 2026 §6 · Grounded Discovery Engine",
    },
    {
      id: "norm",
      label: "eGFR 94",
      triage: "NORMAL",
      triageClass: "text-emerald-400 bg-emerald-500/15 border-emerald-500/35",
      sbar: "Situation: Renal filtration within optimal baseline (94 mL/min/1.73m²). Recommendation: Maintain routine annual metabolic panel.",
      citation: "KDIGO CKD Guideline · Grounded Discovery Engine",
    },
    {
      id: "crit",
      label: "Troponin I ↑",
      triage: "CRITICAL",
      triageClass: "text-rose-400 bg-rose-500/15 border-rose-500/40",
      sbar: "Situation: Acute myocardial injury marker flagged above 99th percentile. Recommendation: Immediate emergency clinical handoff (SBAR P1).",
      citation: "ACC/AHA Chest Pain Protocol · Multi-Agent Consensus",
    },
  ] as const;

  const [selectedId, setSelectedId] = useState<(typeof presets)[number]["id"]>("warn");
  const active = presets.find((p) => p.id === selectedId) || presets[0];

  return (
    <div className="space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-brand-cyan uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> 3-Tier SBAR Triage Sandbox
        </span>
        <span className={cn("px-2 py-0.5 rounded border text-[10px] font-bold", active.triageClass)}>
          TIER 1: {active.triage}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedId(p.id)}
            className={cn(
              "px-2.5 py-1 rounded-md border text-[11px] transition-colors cursor-pointer",
              selectedId === p.id
                ? "bg-brand-cyan/20 border-brand-cyan text-white"
                : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="p-3 rounded-lg bg-black/60 border border-white/10 font-sans text-xs text-gray-200 leading-relaxed space-y-1.5">
        <div>{active.sbar}</div>
        <div className="font-mono text-[10px] text-brand-cyan/90 flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3 shrink-0" />
          <span>{active.citation}</span>
        </div>
      </div>
    </div>
  );
}

function DeoyaniSandbox() {
  const [ttl, setTtl] = useState<number>(600);
  const [tokenSeed, setTokenSeed] = useState<string>("9f4a82c1");
  const [devices, setDevices] = useState<number>(1);
  const [blockedAttempt, setBlockedAttempt] = useState<boolean>(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTtl((prev) => (prev > 1 ? prev - 1 : 600));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleMintToken = () => {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    setTokenSeed(hex);
    setTtl(600);
  };

  const handleAddDevice = () => {
    if (devices >= 2) {
      setBlockedAttempt(true);
    } else {
      setBlockedAttempt(false);
      setDevices((d) => d + 1);
    }
  };

  return (
    <div className="space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-[#D4AF37] uppercase tracking-wider flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" /> Zero-Trust DRM &amp; 2-Device Mutex
        </span>
        <span className="text-[11px] tabular-nums text-emerald-400">
          TTL: {ttl}s (IP-Bound)
        </span>
      </div>

      <div className="p-2.5 rounded-lg bg-black/70 border border-white/10 text-[11px] text-gray-300 break-all">
        sig=hmac_sha256:{tokenSeed}... · Widevine/FairPlay cbcs
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleMintToken}
          className="px-2.5 py-1.5 rounded-md bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/25 text-[11px] transition-colors cursor-pointer"
        >
          Mint 600s Token
        </button>
        <button
          type="button"
          onClick={handleAddDevice}
          className="px-2.5 py-1.5 rounded-md bg-white/5 border border-white/15 text-gray-200 hover:bg-white/10 text-[11px] transition-colors cursor-pointer"
        >
          Connect Device ({devices}/2)
        </button>
        {(devices > 1 || blockedAttempt) && (
          <button
            type="button"
            onClick={() => {
              setDevices(1);
              setBlockedAttempt(false);
            }}
            className="px-2 py-1.5 rounded-md bg-white/5 text-gray-400 hover:text-white text-[11px] transition-colors cursor-pointer"
          >
            Reset Mutex
          </button>
        )}
      </div>

      <div
        className={cn(
          "px-2.5 py-1.5 rounded border text-[11px] tabular-nums",
          blockedAttempt
            ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
            : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
        )}
      >
        {blockedAttempt
          ? "HTTP 409 CONCURRENCY_CEILING_REACHED — 3rd stream rejected cleanly"
          : `Active Slots: ${devices}/2 · 30s Sliding Heartbeat Nominal`}
      </div>
    </div>
  );
}

function AnamikaSandbox() {
  const routes = [
    { id: "kashmir", label: "Kashmir 5N", baseInr: 42500, isForeign: false },
    { id: "chardham", label: "Senior Char Dham", baseInr: 54000, isForeign: false },
    { id: "vietnam", label: "Vietnam Luxe 6D", baseInr: 68000, isForeign: true },
  ] as const;

  const greetings = {
    EN: "Verified family pacing & hotel proximity with zero hidden surcharges.",
    HI: "बिना किसी छिपे शुल्क के परिवार और वरिष्ठ नागरिकों के लिए आरामदायक यात्रा।",
    MR: "कुटुंबासाठी व ज्येष्ठांसाठी पारदर्शक INR/GST दरांसह निवांत प्रवास नियोजन.",
  } as const;

  const [routeId, setRouteId] = useState<(typeof routes)[number]["id"]>("chardham");
  const [travelers, setTravelers] = useState<number>(2);
  const [lang, setLang] = useState<keyof typeof greetings>("EN");

  const selectedRoute = routes.find((r) => r.id === routeId) || routes[0];
  const subtotal = selectedRoute.baseInr * travelers;
  const gst = Math.round(subtotal * 0.05);
  const tcs = selectedRoute.isForeign ? Math.round(subtotal * 0.05) : 0;
  const total = subtotal + gst + tcs;

  return (
    <div className="space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-emerald-400 uppercase tracking-wider">
          INR + GST / LRS Estimator &amp; AI Concierge
        </span>
        <div className="flex items-center gap-1">
          {(["EN", "HI", "MR"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={cn(
                "px-2 py-0.5 rounded text-[10px] border cursor-pointer transition-colors",
                lang === code
                  ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                  : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
              )}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {routes.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRouteId(r.id)}
            className={cn(
              "px-2.5 py-1 rounded-md border text-[11px] cursor-pointer transition-colors",
              routeId === r.id
                ? "bg-emerald-500/20 border-emerald-400 text-white"
                : "bg-white/5 border-white/10 text-gray-400 hover:text-white"
            )}
          >
            {r.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setTravelers((t) => (t >= 6 ? 2 : t + 2))}
          className="px-2.5 py-1 rounded-md border border-white/15 bg-white/5 text-gray-200 hover:bg-white/10 text-[11px] cursor-pointer ml-auto tabular-nums"
        >
          Travelers: {travelers}
        </button>
      </div>

      <div className="p-3 rounded-lg bg-black/60 border border-white/10 space-y-1.5">
        <div className="flex justify-between text-[11px] text-gray-300 tabular-nums">
          <span>Base + 5% GST {selectedRoute.isForeign ? "+ 5% LRS TCS" : "(Domestic)"}</span>
          <span className="text-emerald-400 font-bold">₹{total.toLocaleString("en-IN")}</span>
        </div>
        <div className="font-sans text-xs text-gray-300 pt-1 border-t border-white/10">
          {greetings[lang]}
        </div>
      </div>
    </div>
  );
}

function ArthaDeskSandbox() {
  const [online, setOnline] = useState(false);
  const [queuedInvoices, setQueuedInvoices] = useState(2);
  const [syncedCount, setSyncedCount] = useState(14);

  const handleToggleNetwork = () => {
    setOnline((prev) => {
      const next = !prev;
      if (next && queuedInvoices > 0) {
        setSyncedCount((s) => s + queuedInvoices);
        setQueuedInvoices(0);
      }
      return next;
    });
  };

  const handleCreateInvoice = () => {
    if (online) {
      setSyncedCount((s) => s + 1);
    } else {
      setQueuedInvoices((q) => q + 1);
    }
  };

  return (
    <div className="space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-brand-violet uppercase tracking-wider">
          Offline-First SQLite Outbox
        </span>
        <button
          type="button"
          onClick={handleToggleNetwork}
          className={cn(
            "px-2.5 py-1 rounded-full border text-[10px] flex items-center gap-1.5 cursor-pointer transition-colors",
            online
              ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
              : "bg-brand-amber/15 border-brand-amber/40 text-brand-amber"
          )}
        >
          {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <span>{online ? "Cloud Online" : "Rural Offline Mode"}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
        <div className="p-2.5 rounded-lg bg-black/60 border border-white/10">
          <div className="text-gray-400 text-[10px]">Local SQLite Queue</div>
          <div className="text-base font-bold text-brand-amber">{queuedInvoices} pending</div>
        </div>
        <div className="p-2.5 rounded-lg bg-black/60 border border-white/10">
          <div className="text-gray-400 text-[10px]">Synced Cloud Ledger</div>
          <div className="text-base font-bold text-emerald-400">{syncedCount} committed</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCreateInvoice}
          className="px-3 py-1.5 rounded-md bg-brand-violet/20 border border-brand-violet/45 text-white hover:bg-brand-violet/30 text-[11px] transition-colors cursor-pointer"
        >
          + Generate GST Bill
        </button>
        {!online && queuedInvoices > 0 && (
          <button
            type="button"
            onClick={handleToggleNetwork}
            className="px-3 py-1.5 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/25 text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Reconnect &amp; Flush
          </button>
        )}
      </div>
    </div>
  );
}

function CreativeOrGrowthSandbox({ projectId }: { projectId: string }) {
  const [graded, setGraded] = useState(true);

  if (projectId === "p2") {
    return (
      <div className="space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#D4AF37] uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5" /> 4K ACES Color &amp; Finishing Pipeline
          </span>
          <button
            type="button"
            onClick={() => setGraded((g) => !g)}
            className="px-2.5 py-1 rounded border border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#D4AF37] text-[10px] cursor-pointer"
          >
            {graded ? "View Flat Log" : "Apply 4K Grade"}
          </button>
        </div>

        <div
          className={cn(
            "p-3 rounded-lg border border-white/10 transition-[filter,background-color] duration-300",
            graded
              ? "bg-gradient-to-r from-[#1a1205] via-[#261b08] to-[#0a1322] saturate-125 contrast-110"
              : "bg-zinc-900/80 saturate-50 contrast-90"
          )}
        >
          <div className="flex justify-between text-[11px] text-white mb-1">
            <span>DaVinci Resolve 4K Master</span>
            <span className="text-[#D4AF37]">{graded ? "Rec.709 Theatrical" : "Camera Log-C"}</span>
          </div>
          <p className="font-sans text-xs text-gray-300">
            Remastered &amp; trailer-edited landmark Marathi &amp; Hindi cinema titles with CBFC-ready audio loudness.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5 font-mono text-xs">
      <div className="text-[11px] text-brand-cyan uppercase tracking-wider">
        Multi-Channel Funnel Telemetry
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 rounded-lg bg-black/60 border border-white/10">
          <dt className="text-[10px] text-gray-400">Schema SEO</dt>
          <dd className="text-sm font-bold text-white tabular-nums mt-0.5">Rich LD+</dd>
        </div>
        <div className="p-2 rounded-lg bg-black/60 border border-white/10">
          <dt className="text-[10px] text-gray-400">YouTube CTR</dt>
          <dd className="text-sm font-bold text-brand-cyan tabular-nums mt-0.5">+3.4x</dd>
        </div>
        <div className="p-2 rounded-lg bg-black/60 border border-white/10">
          <dt className="text-[10px] text-gray-400">Pipelines</dt>
          <dd className="text-sm font-bold text-emerald-400 tabular-nums mt-0.5">Multi-CDN</dd>
        </div>
      </dl>
    </div>
  );
}

export function ProjectMiniSandbox({ projectId }: { projectId: string }) {
  return (
    <div className="mt-4 p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
      {projectId === "p1" && <AegisSandbox />}
      {projectId === "p0" && <DeoyaniSandbox />}
      {projectId === "p6" && <AnamikaSandbox />}
      {projectId === "p5" && <ArthaDeskSandbox />}
      {(projectId === "p2" || projectId === "p3") && (
        <CreativeOrGrowthSandbox projectId={projectId} />
      )}
    </div>
  );
}
