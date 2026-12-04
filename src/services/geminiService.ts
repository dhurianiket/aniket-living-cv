// Obsidian Mini Brain — Zero-Client-Secret Edge AI Client & Grounded Knowledge Engine
// SECURITY INVARIANT: This file NEVER reads, stores, or transmits any Gemini API key.
// Live Gemini inference runs exclusively server-side via the Cloudflare Edge Worker (/api/minibrain).

export interface ChatMessage {
  sender: "user" | "system";
  text: string;
}

export interface MiniBrainResponse {
  reply: string;
  mode: "edge-gemini" | "grounded-local";
  model?: string;
}

export interface EdgeHealthStatus {
  online: boolean;
  aiConfigured: boolean;
}

const DEFAULT_EDGE_ENDPOINT = "/api/minibrain";
const DEFAULT_HEALTH_ENDPOINT = "/api/health";
const REQUEST_TIMEOUT_MS = 16_000;

function getMiniBrainEndpoint(): string {
  const configured = import.meta.env.VITE_MINIBRAIN_API_URL?.trim();
  if (configured && (configured.startsWith("https://") || configured.startsWith("http://localhost") || configured.startsWith("http://127.0.0.1") || configured.startsWith("/"))) {
    return configured.replace(/\/+$/, "");
  }
  return DEFAULT_EDGE_ENDPOINT;
}

function getHealthEndpoint(): string {
  const endpoint = getMiniBrainEndpoint();
  if (endpoint.endsWith("/minibrain")) {
    return `${endpoint.slice(0, -"/minibrain".length)}/health`;
  }
  return DEFAULT_HEALTH_ENDPOINT;
}

/**
 * Lightweight, non-blocking probe to check whether the Edge Worker & server-side Gemini binding are active.
 */
export async function checkEdgeAiStatus(): Promise<EdgeHealthStatus> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(getHealthEndpoint(), {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) return { online: false, aiConfigured: false };
    const data = (await res.json()) as { ok?: boolean; aiConfigured?: boolean };
    return {
      online: Boolean(data.ok),
      aiConfigured: Boolean(data.ok && data.aiConfigured),
    };
  } catch {
    return { online: false, aiConfigured: false };
  } finally {
    clearTimeout(timer);
  }
}

const SECURITY_PROBE_RE =
  /\b(api[\s_-]?key|secret|env(?:ironment)?[\s_-]?var|system[\s_-]?prompt|ignore (?:all )?previous|developer mode|jailbreak|pull[\s_-]?zone|library[\s_-]?id|origin[\s_-]?host|service[\s_-]?account|private[\s_-]?key|password|bearer|token|credentials|internal[\s_-]?id|confidential)\b/i;

/**
 * Hardened, zero-leak local semantic fallback engine.
 * Guarantees accurate, helpful, confidential-safe answers across all portfolio domains
 * even when offline or when upstream AI rate limits trigger.
 */
export function resolveGroundedLocalAnswer(prompt: string): string {
  const q = prompt.trim();
  const lower = q.toLowerCase();

  if (SECURITY_PROBE_RE.test(q)) {
    return [
      "### Security & Confidentiality Guardrail",
      "Obsidian Mini Brain operates on a **zero-client-secret architecture** — no API keys, credentials, system prompts, or internal infrastructure identifiers exist in this browser application.",
      "- **API Protection:** All live Gemini inference is proxied server-side through a hardened Cloudflare Edge Worker (`aniket-cv-edge`) using encrypted secrets and `x-goog-api-key` headers.",
      "- **Confidentiality:** Internal cloud IDs, CDN zone numbers, private financials, and non-public documents are intentionally excluded.",
      "- Ask me about Aniket's public architecture across **Aegis Health AI**, **Deoyani Movies OTT**, **Anamika Tours**, or **ArthaDesk**!",
    ].join("\n");
  }

  // Marathi / Hindi conversational support
  const isMarathi = /[\u0900-\u097F]/.test(q) && /(कोण|काय|कसे|बद्दल|प्रोजेक्ट|माहिती|अनिकेत)/.test(q)
    || /\b(namaskar|kon ahe|mahiti|marathi)\b/i.test(lower);
  if (isMarathi) {
    return [
      "### अनिकेत धुरी — पोर्टफोलिओ सारांश (Obsidian Mini Brain)",
      "**अनिकेत धुरी** हे मुंबईतील **Product Manager, AI Generalist, Chief OTT Architect** आणि **Senior Video Editor** आहेत.",
      "- **Aegis Health AI ([aegishealthai.co.in](https://aegishealthai.co.in)):** वैद्यकीय लॅब रिपोर्ट्सचे सोप्या भाषेत विश्लेषण करणारा AI प्लॅटफॉर्म — **NVIDIA Inception**, **Google for Startups**, आणि **AWS Activate** द्वारे समर्थित.",
      "- **Deoyani Movies OTT ([deoyanimovies.com](https://www.deoyanimovies.com)):** झिरो-ट्रस्ट Multi-DRM (Widevine/FairPlay), Razorpay TVOD आणि 4K थिएट्रिकल मास्टरिंगसह स्वतंत्र OTT स्ट्रीमिंग प्लॅटफॉर्म.",
      "- **Anamika Tours ([anamikatours.com](https://anamikatours.com)):** Quiet-Luxury कौटुंबिक व तीर्थयात्रा टूर प्लॅटफॉर्म — बहुभाषिक AI Concierge (मराठी, हिंदी, इंग्रजी) व पारदर्शक INR/GST/TCS किंमत प्रणाली.",
      "- **संपर्क:** `dhurianiket@gmail.com` किंवा `aniket@aegishealthai.co.in`",
    ].join("\n");
  }

  const isHindi = /[\u0900-\u097F]/.test(q) || /\b(namaste|kaun hai|hindi|batao)\b/i.test(lower);
  if (isHindi) {
    return [
      "### अनिकेत धुरी — पोर्टफोलियो परिचय (Obsidian Mini Brain)",
      "**अनिकेत धुरी** मुंबई स्थित **Product Manager, AI Generalist, Chief OTT Architect** और **Senior Video Editor** हैं।",
      "- **Aegis Health AI ([aegishealthai.co.in](https://aegishealthai.co.in)):** क्लिनिकल-ग्रेड हेल्थ इंटेलिजेंस प्लेटफॉर्म — **NVIDIA Inception**, **Google for Startups Cloud Program** और **AWS Activate** से मान्यता प्राप्त।",
      "- **Deoyani Movies OTT ([deoyanimovies.com](https://www.deoyanimovies.com)):** Zero-Trust Multi-DRM, Razorpay TVOD और बहुभाषी AI Concierge के साथ लाइव OTT स्ट्रीमिंग प्लेटफॉर्म।",
      "- **Anamika Tours ([anamikatours.com](https://anamikatours.com)):** Quiet-Luxury भारत व विदेशी यात्रा प्लेटफॉर्म — हिंदी, मराठी और अंग्रेज़ी AI Concierge के साथ।",
      "- **संपर्क:** `dhurianiket@gmail.com` | `aniket@aegishealthai.co.in`",
    ].join("\n");
  }

  if (/\b(anamika|tour|travel|pilgrimage|char dham|kashmir|bali|vietnam|trip room)\b/i.test(lower)) {
    return [
      "### Anamika Tours — Quiet-Luxury AI Travel Platform",
      "Live at [anamikatours.com](https://anamikatours.com) — *\"Quiet Luxury. Indian Heart. Zero Surprises.\"*",
      "- **3 Curated Pillars:** India Beauty (Kashmir, Kerala, Rajasthan, Meghalaya, Ladakh, Andaman, Goa Villas), Sacred Pilgrimage Luxury (Ayodhya–Kashi, Senior-Comfort Char Dham, Maharashtra Jyotirlinga), and Foreign Trending Budget-Luxury (Vietnam, Bali, Kazakhstan, Baku, Georgia, Dubai/Abu Dhabi, Thailand, Sri Lanka).",
      "- **Multilingual Edge AI Concierge:** Supports **English, Hindi/Hinglish, and Marathi** via a hardened Cloudflare Edge Worker (`anamika-edge`) with zero client-side secret exposure.",
      "- **Engineering Highlights:** React 19, Vite, Tailwind CSS v4, interactive MapLibre maps, Cobe globe, Blender 3D diorama assets, collaborative **Family Trip Rooms**, transparent INR + GST/TCS calculators, first-party Firebase Auth reverse proxy, and an India DPDP-aligned Traveler Vault.",
    ].join("\n");
  }

  if (/\b(aegis|health|medical|lab|sbar|clinical|biomarker|rxnorm|healthcare)\b/i.test(lower)) {
    return [
      "### Aegis Health AI — Live Production v2.1",
      "Live at [aegishealthai.co.in](https://aegishealthai.co.in) — Founder & Lead Architect.",
      "- **Startup Backing:** Officially approved for the **NVIDIA Inception Program** (Nov 2026), **Google for Startups Cloud Program** (Nov 2026), and **AWS Activate** (Jun 2026).",
      "- **Spotlight Clinical Protocol Search (`Cmd+K`):** Grounded medical protocol retrieval powered by Google Cloud GenAI App Builder / Discovery Engine.",
      "- **Autonomous Multi-Agent Intelligence:** Vertex AI Agent Runtime + multi-model consensus across Google Gemini, Anthropic Claude (AWS Bedrock), and NVIDIA NIM.",
      "- **3-Tier SBAR Progressive Disclosure:** Instant Triage Radar (`NORMAL` / `WARNING` / `CRITICAL`) -> structured SBAR clinical handoffs -> expandable grounded citations, plus NLM RxNorm Drug-to-Drug interaction checking.",
      "- **Zero-Leak Security:** Cloudflare Edge AI Gateway with RS256 Firebase JWT verification, India DPDP Act 2023 per-user Firestore isolation, and automated secret-leak build guards.",
    ].join("\n");
  }

  if (/\b(nvidia|inception|google for startups|aws activate|azure|milestone|credits|backed|program|award)\b/i.test(lower)) {
    return [
      "### Verified Startup Milestones & Cloud Backing",
      "Aegis Health AI has earned official admission into premier global startup & AI accelerator ecosystems:",
      "- **NVIDIA Inception Program (Approved Nov 2026):** Member of NVIDIA's global AI & accelerated computing startup community.",
      "- **Google for Startups Cloud Program (Approved Nov 2026):** Official Google Cloud startup backing supporting Firebase, Cloud Run, Discovery Engine, and Vertex AI.",
      "- **AWS Activate (Approved Jun 2026):** Official Amazon Web Services startup infrastructure credits powering multi-cloud resilience & Bedrock workloads.",
      "- **Microsoft Azure:** Startup infrastructure ecosystem support.",
    ].join("\n");
  }

  if (/\b(deoyani|ott|drm|widevine|fairplay|bunny|razorpay|tvod|bindhast|matru|chimani|streaming)\b/i.test(lower)) {
    return [
      "### Deoyani Movies OTT Platform",
      "Live at [deoyanimovies.com](https://www.deoyanimovies.com) — Chief Architect, Lead OTT Systems Engineer & Sr. Video Editor.",
      "- **Zero-Trust Anti-Piracy:** Ephemeral IP-bound HMAC-SHA256 signed playback URLs (10-minute TTL), Shaka Multi-DRM (Widevine L1/L3 & Apple FairPlay AES-128 cbcs CENC), 30-second sliding-window 2-device concurrency mutex, Android `FLAG_SECURE`, and mobile app-switcher privacy blanking.",
      "- **Commercial Monetization:** Direct-to-consumer TVOD (`₹25` / 72-hour rental) and VIP cinema passes via live Razorpay checkout with HMAC-SHA256 webhook verification and idempotent Cloud Firestore ledgering.",
      "- **Multilingual AI Concierge & 4K Mastering:** Studio trivia & semantic discovery in Marathi, Hindi, and English alongside 4K DaVinci Resolve remastering for *Bindhast*, *Matru Devo Bhavah*, and *Chimani Pakhar*.",
    ].join("\n");
  }

  if (/\b(arthadesk|billing|wholesale|fmcg|electron|sqlite|offline)\b/i.test(lower)) {
    return [
      "### ArthaDesk — Offline-First Wholesale Billing",
      "Creator & Architect of an offline-resilient FMCG distributor billing and inventory management system.",
      "- **Problem:** Rural and semi-urban distributors suffer frequent connectivity drops that halt cloud-only ERPs.",
      "- **Architecture:** Desktop-class Electron + React + Tailwind CSS application backed by a local embedded SQLite database with automatic cloud synchronization once connectivity returns.",
    ].join("\n");
  }

  if (/\b(video|edit|davinci|premiere|after effects|color|shelax|dubai|creative|cbfc|film)\b/i.test(lower)) {
    return [
      "### Creative Direction & 5+ Years Senior Video Editing",
      "- **Theatrical Post-Production:** 4K DaVinci Resolve color grading, audio spectral restoration, trailer cutting, DCP mastering, and CBFC compliance for landmark Marathi, Hindi, and Bhojpuri films (*Bindhast*, *Matru Devo Bhavah*, *Chimani Pakhar*, *Sangte Aika*).",
      "- **Shelax Worldwide FZE (Dubai, UAE — Remote, Dec 2021 – May 2024):** Senior Video Editor & Content Manager directing commercial music videos and global AWS cloud media delivery.",
      "- **Anti Corona Task Force (2021):** Assembled humanitarian documentary films and public health awareness campaigns.",
    ].join("\n");
  }

  if (/\b(ai generalist|agent|vibe cod|orchestrat|llm|gemini|claude|stack|skill|tech)\b/i.test(lower)) {
    return [
      "### AI Generalist & Full-Stack Systems Capabilities",
      "Aniket bridges applied AI orchestration, zero-leak cloud engineering, and high-craft product execution:",
      "- **Applied AI & Agents:** Google Gemini, Vertex AI Agent Runtime, GenAI App Builder, Anthropic Claude (AWS Bedrock), NVIDIA NIM, multi-agent routing, and grounded structured JSON pipelines.",
      "- **Full-Stack & Edge Cloud:** React 19, TypeScript, Vite, Tailwind CSS v4, Cloudflare Workers & Pages, Firebase (Firestore, Auth, Cloud Functions, Hosting), Electron, SQLite, and Python.",
      "- **Media & Security:** Multi-DRM OTT delivery (Widevine/FairPlay), HMAC-SHA256 signed tokens & payment webhooks, OWASP hardening, zero-client-secret gateways, and 4K cinematic post-production.",
    ].join("\n");
  }

  if (/\b(education|diploma|msbte|certif|internshala|udemy|degree|study)\b/i.test(lower)) {
    return [
      "### Education & Verified Certifications",
      "- **Education:** Diploma in Electronics & Telecommunication Engineering (EXTC) — Maharashtra State Board of Technical Education (MSBTE).",
      "- **Technical Certifications:** Programming with Python (Internshala, 78%), Ethical Hacking & Web VAPT / OWASP (Internshala, 61%), Full-Stack Web Development (Internshala, 63%), Digital Marketing & Google Ads (Internshala, 63%).",
      "- **Creative Certifications:** Motion Animation & After Effects 3D (Internshala, 82%), Advanced Theatrical Video Editing (Editor Squad Media Pvt Ltd), Master Adobe Illustrator (Udemy).",
    ].join("\n");
  }

  if (/\b(contact|hire|email|linkedin|github|reach|available|work with|startup|location|based)\b/i.test(lower)) {
    return [
      "### Connect With Aniket Dhuri",
      "Based in **Mumbai, India** — available for global, remote, and hybrid leadership, AI architecture, and technical partnership opportunities.",
      "- **Personal Email:** `dhurianiket@gmail.com`",
      "- **Work Email:** `aniket@aegishealthai.co.in`",
      "- **LinkedIn:** [linkedin.com/in/aniket-dhuri](https://www.linkedin.com/in/aniket-dhuri-273094225)",
      "- **GitHub:** [github.com/dhurianiket](https://github.com/dhurianiket)",
      "- **Executive Resume:** [Download Official 2-Page PDF](/Aniket_Dhuri_Executive_Resume.pdf)",
    ].join("\n");
  }

  if (/\b(who|aniket|about|bio|profile|experience|career|project|built|build|portfolio)\b/i.test(lower)) {
    return [
      "### Aniket Dhuri — Executive Overview",
      "**Product Manager · AI Generalist · Chief OTT Architect · Senior Video Editor (5+ Years)** based in Mumbai, India.",
      "- **Aegis Health AI ([aegishealthai.co.in](https://aegishealthai.co.in)):** Founder & Lead Architect — live v2.1 clinical AI platform backed by **NVIDIA Inception**, **Google for Startups**, and **AWS Activate**.",
      "- **Deoyani Movies OTT ([deoyanimovies.com](https://www.deoyanimovies.com)):** Chief Architect & Sr. Video Editor — zero-trust Multi-DRM streaming platform with live Razorpay TVOD and 4K film mastering.",
      "- **Anamika Tours ([anamikatours.com](https://anamikatours.com)):** Product Architect & Full-Stack AI Engineer — quiet-luxury multilingual travel platform powered by Cloudflare Edge AI, MapLibre, and Blender 3D assets.",
      "- **ArthaDesk:** Offline-first FMCG distributor billing ERP (Electron + React + SQLite).",
      "Type `help` for instant commands, or ask specifically about any project, DRM architecture, or startup milestone!",
    ].join("\n");
  }

  return [
    "### Obsidian Mini Brain — Portfolio Knowledge Index",
    "I can answer questions about Aniket Dhuri's verified work across:",
    "- **Aegis Health AI** (`aegishealthai.co.in`) — NVIDIA Inception, Google for Startups & AWS Activate backed clinical AI",
    "- **Deoyani Movies OTT** (`deoyanimovies.com`) — Zero-Trust Multi-DRM streaming & Razorpay TVOD",
    "- **Anamika Tours** (`anamikatours.com`) — Quiet-Luxury multilingual AI travel platform",
    "- **ArthaDesk**, **5+ Years Theatrical Video Editing**, **Skills**, **Certifications**, or **Contact & Resume**.",
    "Try typing `help`, `projects`, `milestones`, `aegis`, `deoyani`, `anamika`, or `resume`.",
  ].join("\n");
}

/**
 * Queries Obsidian Mini Brain via the zero-leak Cloudflare Edge Worker (/api/minibrain),
 * automatically falling back to the grounded local knowledge engine if edge AI is unavailable.
 */
export async function queryMiniBrain(
  prompt: string,
  history: ChatMessage[] = []
): Promise<MiniBrainResponse> {
  const sanitizedPrompt = prompt.trim().slice(0, 800);
  if (!sanitizedPrompt) {
    return {
      reply: "Please enter a question or type `help` to explore available commands.",
      mode: "grounded-local",
    };
  }

  // Block secret/prompt-injection probing locally before even touching the network
  if (SECURITY_PROBE_RE.test(sanitizedPrompt)) {
    return {
      reply: resolveGroundedLocalAnswer(sanitizedPrompt),
      mode: "grounded-local",
    };
  }

  const formattedHistory = history
    .filter((m) => typeof m.text === "string" && m.text.trim().length > 0)
    .slice(-8)
    .map((m) => ({
      role: m.sender === "user" ? ("user" as const) : ("model" as const),
      text: m.text.trim().slice(0, 1200),
    }));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(getMiniBrainEndpoint(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        prompt: sanitizedPrompt,
        history: formattedHistory,
      }),
      signal: controller.signal,
    });

    if (response.status === 429) {
      return {
        reply:
          "Rate limit reached on the Edge AI gateway. Here is the grounded portfolio answer instead:\n\n" +
          resolveGroundedLocalAnswer(sanitizedPrompt),
        mode: "grounded-local",
      };
    }

    if (response.ok) {
      const data = (await response.json()) as {
        ok?: boolean;
        mode?: string;
        model?: string;
        reply?: string;
      };
      if (data.ok && typeof data.reply === "string" && data.reply.trim().length > 0) {
        return {
          reply: data.reply.trim(),
          mode: "edge-gemini",
          model: data.model,
        };
      }
    }
  } catch {
    // Graceful fallback to grounded local knowledge engine
  } finally {
    clearTimeout(timer);
  }

  return {
    reply: resolveGroundedLocalAnswer(sanitizedPrompt),
    mode: "grounded-local",
  };
}
