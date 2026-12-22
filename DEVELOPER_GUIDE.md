# Aniket Dhuri — Living CV (`aniket-living-cv`) Developer Guide & Technical Manual

> **Source of Truth:** Every architecture diagram, database rule, API contract, security control, and inventory table in this manual is verified directly against the codebase. Auto-synced blocks (`<!-- AUTO-SYNC:START:* -->`) are deterministically regenerated from source files via `npm run docs:sync`, local Git pre-commit hooks, and GitHub Actions (`.github/workflows/docs-auto-sync.yml`).

**Production URL:** [https://aniket.aegishealthai.co.in](https://aniket.aegishealthai.co.in)  
**Firebase Project / Hosting Site:** `aegis-health-app-90697` / Target `cv` (`aniket-living-cv`)  
**Cloudflare Edge Worker:** `aniket-cv-edge` (`aniket.aegishealthai.co.in/api/*`)

---

## Documentation Map

| Document | Scope |
| --- | --- |
| [`DEVELOPER_GUIDE.md`](DEVELOPER_GUIDE.md) | Master architectural overview, live auto-synced codebase snapshot, quickstart, and navigation index |
| [`docs/architecture.md`](docs/architecture.md) | React 19 SPA topology, Vite manual chunks, state/event architecture, Three.js WebGL & degradation pipeline, full component & dependency inventory |
| [`docs/database.md`](docs/database.md) | Cloud Firestore schema, access hooks, write-only PII protections, complete `firestore.rules` matrix, and index status |
| [`docs/api.md`](docs/api.md) | Cloudflare Edge Worker (`aniket-cv-edge`) HTTP API contract, Gemini 4-model fallback chain, FormSubmit dual-channel contact flow, and offline grounded engine |
| [`docs/security.md`](docs/security.md) | Defense-in-depth security architecture, zero-client-secret boundary, `check-client-env.mjs` build gates, CSP/HTTP headers, output redaction, and verified hardening backlog |
| [`docs/operations.md`](docs/operations.md) | Local development workflow, environment variables & secrets matrix, CI/CD pipelines, manual deployment runbooks, troubleshooting, and Auto-Update Documentation System |
| [`SECURITY.md`](SECURITY.md) | Concise secrets policy and compromised-key rotation runbook |
| [`agent.md`](agent.md) | AI editing guardrails protecting visual theme, component structure, Firebase config, and factual CV content |

---

## Live Repository Snapshot (Auto-Synced)

<!-- AUTO-SYNC:START:meta-snapshot -->
| Metric | Verified Value |
| --- | --- |
| Package / Version | `aniket-living-cv` v`2.0.0` |
| Core Frontend Stack | React `^19.0.1` · Vite `^6.4.5` · Tailwind `^4.1.14` · Three.js `^0.187.0` · Firebase `^12.19.0` |
| Edge Worker | `aniket-cv-edge` v`1.0.0` (compat `2026-12-04`, Wrangler `^4.166.0`) |
| Frontend Modules (`src/`) | 25 components · 1 hooks · 2 lib helpers · 1 services |
| Worker Source & Tests | 3 source modules · 1 Vitest test suite(s) |
| Public Assets (`public/`) | 8 static files |
| CI/CD Workflows (`.github/workflows/`) | 4 active workflow files |
<!-- AUTO-SYNC:END:meta-snapshot -->

---

## High-Level System Architecture

`aniket-living-cv` uses a **Zero-Client-Secret Edge-Proxied JAMstack** architecture. Static assets and the React 19 SPA are served via **Firebase Hosting** (`aniket-living-cv` target on project `aegis-health-app-90697`), while Cloudflare DNS proxies `aniket.aegishealthai.co.in` and intercepts `/api/*` directly at the edge via the **`aniket-cv-edge`** Cloudflare Worker.

```mermaid
flowchart TB
    subgraph Client["Browser Client (React 19 + Vite 6 + Tailwind v4 + Three.js)"]
        UI["SPA Shell & 10 Sections (src/App.tsx)"]
        BrainUI["ObsidianMiniBrain Terminal (src/components/ObsidianMiniBrain.tsx)"]
        ContactUI["ProofContact & ScanModal"]
        LocalFallback["Deterministic Local Engine (src/services/geminiService.ts)"]
        WebGL["Three.js 3D Scenes + 2D Canvas (src/lib/webgl.ts)"]
    end

    subgraph Hosting["Firebase Hosting (Site: aniket-living-cv, Target: cv)"]
        SPA["dist/ Static Assets + CSP & Security Headers (firebase.json)"]
    end

    subgraph Edge["Cloudflare Edge (Zone: aegishealthai.co.in)"]
        Worker["Cloudflare Worker: aniket-cv-edge (aniket.aegishealthai.co.in/api/*)"]
        EdgeCache["caches.default Per-IP Rate Limiter (20 req/min)"]
        SecGuard["CORS + Sec-Fetch-Site + 12KB Cap + Probe Filter + Redactor"]
    end

    subgraph Upstreams["External & Cloud Services"]
        Gemini["Google Generative Language API (v1beta, 4-Model Fallback)"]
        Firestore["Cloud Firestore (analytics, contacts, scans, featureFlags)"]
        FormSubmit["FormSubmit AJAX (formsubmit.co/ajax/dhurianiket@gmail.com)"]
    end

    Client -- "HTTPS GET /* (static assets)" --> SPA
    BrainUI -- "GET /api/health & POST /api/minibrain" --> Worker
    Worker --> SecGuard
    SecGuard --> EdgeCache
    SecGuard -- "POST :generateContent (x-goog-api-key header)" --> Gemini
    BrainUI -. "On 429 / offline / unconfigured" .-> LocalFallback
    ContactUI -- "addDoc (write-only rules)" --> Firestore
    ContactUI -- "POST JSON (10s timeout, parallel)" --> FormSubmit
    BrainUI -- "addDoc analytics (open_minibrain)" --> Firestore
```

### Core Architectural Invariants

1. **Zero Client Secrets:** No Gemini API key, service account, or private token is ever prefixed with `VITE_*`, injected via Vite `define`, or bundled into `dist/`. Enforced automatically by `scripts/check-client-env.mjs` on `prebuild`, `postbuild`, `.git/hooks/pre-commit`, and GitHub Actions.
2. **Server-Side AI Proxy with Seamless Local Degradation:** All live AI queries route to same-origin `/api/minibrain`, handled by `workers/aniket-cv-edge`. If the Worker is unreachable, rate-limited (`429`), unconfigured, or accessed from a Firebase preview domain (`*.web.app`), `src/services/geminiService.ts` seamlessly degrades to `resolveGroundedLocalAnswer()` without breaking UX.
3. **Write-Only Public Telemetry & Contact Archive:** `firestore.rules` enforces a strict global default deny (`allow read, write: if false;`), allowing only schema-validated `create` operations on `analytics`, `contacts`, and `scans` (never `read`, `update`, or `delete`), plus public read-only `featureFlags`.
4. **Dual-Channel Contact Delivery:** `ProofContact.tsx` executes `Promise.allSettled()` across Cloud Firestore (`contacts`) and FormSubmit AJAX email delivery (`https://formsubmit.co/ajax/dhurianiket@gmail.com`), with a pre-filled WhatsApp fallback (`https://wa.me/919969330257`).
5. **Hardware-Aware 3D & Motion Accessibility:** All Three.js WebGL scenes (`HeroBackdrop3D`, `HeroCanvas3D`, `SkillGalaxyCanvas`) probe hardware acceleration via `hasWebGLSupport()`, pause `requestAnimationFrame` when hidden/offscreen via `subscribeRenderVisibility()`, and gracefully fall back to 2D CSS/Grid alternatives when WebGL is unavailable or `reduceMotion` is enabled.

---

## Quick Start for Developers

**Prerequisite:** Node.js `22+`

```bash
# 1. Install frontend dependencies
npm ci

# 2. Configure public Firebase Web SDK variables (NEVER add GEMINI_API_KEY here)
cp .env.example .env.local

# 3. Start Vite dev server on http://localhost:3000 (proxies /api/* -> http://127.0.0.1:8787)
npm run dev

# 4. (Optional) Run the Cloudflare Edge Worker locally in a second terminal
cd workers/aniket-cv-edge
npm ci
npx wrangler dev
```

### Essential Verification & Documentation Commands

```bash
npm run lint          # Root TypeScript typecheck (tsc --noEmit)
npm run build         # prebuild secret guard -> vite build -> postbuild dist/ secret scan
npm run check:secrets # Standalone src/ + dist/ secret & confidential-ID scan
npm run docs:sync     # Deterministically regenerate all auto-synced manual sections
npm run docs:check    # Verify zero documentation drift (CI gate)

# Edge Worker verification
cd workers/aniket-cv-edge && npm run lint && npm test
```

---

## Executive Summary by Domain

### 1. Frontend & State ([`docs/architecture.md`](docs/architecture.md))
- **Stack:** React `19.0.1`, Vite `6.4.5`, Tailwind CSS `4.1.14`, Three.js `0.187.0`, `motion` `12.23.24`, Firebase JS SDK `12.19.0`.
- **Entry & Sections:** `src/main.tsx` mounts `src/App.tsx` wrapped in `AppStateProvider`. Four shell components (`ScrollProgressRail`, `Header`, `CommandPalette`, `Hero`) load eagerly; 9 sections (`SkillConstellation`, `About`, `FounderMilestones`, `ExperienceTimeline`, `Certifications`, `FeaturedProjects`, `SelectedWriting`, `HireMe`, `ProofContact`), 3 modals (`ScanModal`, `CaseStudyModal`, `ObsidianMiniBrain`), `BackgroundParticles`, and `AchievementTicker` are lazy-loaded via `React.lazy`.
- **Persona Modes:** `AppStateContext` manages `mode` (`default | recruiter | founder | creative`), dynamically reordering projects/intake cards and tailoring `ScanModal` telemetry.

### 2. Database ([`docs/database.md`](docs/database.md))
- **Store:** Cloud Firestore on project `aegis-health-app-90697`.
- **Collections:** `contacts` (write-only), `analytics` (write-only), `scans` (write-only), `featureFlags` (read-only; client hook exists but is currently unmounted).
- **Indexes:** Zero composite indexes needed (`firestore.indexes.json` is empty).

### 3. API & Edge Worker ([`docs/api.md`](docs/api.md))
- **Routes:** `GET /api/health`, `POST /api/minibrain`, `OPTIONS *` on `aniket.aegishealthai.co.in/api/*`.
- **AI Models:** Fallback chain `gemini-3-flash-preview` -> `gemini-3.1-flash-lite-preview` -> `gemini-3.1-flash-lite` -> `gemini-flash-latest` via `generativelanguage.googleapis.com/v1beta` with `15,000ms` timeout and `AbortSignal.any`.
- **Outbound Client API:** `POST https://formsubmit.co/ajax/dhurianiket@gmail.com` (`10,000ms` timeout) from `ProofContact.tsx`.

### 4. Security Architecture ([`docs/security.md`](docs/security.md))
- **5 Layers:** Client bundle secret gates (`scripts/check-client-env.mjs`), strict Firebase Hosting CSP & security headers (`firebase.json`), Edge Worker CORS + `Sec-Fetch-Site` + 12 KB stream cap + 20 req/min/IP rate limiter + prompt-injection detector + 13-pattern output redactor (`workers/aniket-cv-edge/src/security.ts`), strict schema-enforced `firestore.rules`, and CI/pre-commit scanning.

### 5. Auto-Update System ([`docs/operations.md`](docs/operations.md))
- **Deterministic Engine:** [`scripts/sync-docs.mjs`](scripts/sync-docs.mjs) parses `package.json`, `workers/aniket-cv-edge/*`, `src/**`, `firestore.rules`, `firestore.indexes.json`, `firebase.json`, `.env.example`, and `.github/workflows/*.yml` to update all `<!-- AUTO-SYNC:START:* -->` blocks with zero hallucinations.
- **Automatic Triggers:** Local `.git/hooks/pre-commit` (auto-syncs and re-scans staged files before every commit) + GitHub Actions `.github/workflows/docs-auto-sync.yml` (auto-commits on `main` pushes and enforces `--check` on pull requests).

---

## Common Developer Tasks

| Task | Files to Edit | Verification |
| --- | --- | --- |
| Update CV projects, skills, roles, or certifications | `src/data.tsx`, `workers/aniket-cv-edge/src/knowledge.ts`, `src/services/geminiService.ts` (local fallback) | `npm run lint && npm run build`, worker `npm test` |
| Update Mini Brain model fallback list or system prompt | `workers/aniket-cv-edge/src/index.ts`, `workers/aniket-cv-edge/src/knowledge.ts` | `cd workers/aniket-cv-edge && npm run lint && npm test` |
| Update Resume PDF | Replace `public/Aniket_Dhuri_Executive_Resume.pdf` (source: `public/resume.html`) | `npm run check:secrets` (note: 1-hour cache header) |
| Add a new public `VITE_*` variable | `.env.example`, `src/...`, GitHub Actions `firebase-hosting-*.yml` | `npm run check:secrets` + `npm run docs:sync` |
| Rotate Gemini API key | Google Cloud Console -> `npx wrangler secret put GEMINI_API_KEY` -> GitHub Actions Secret `GEMINI_API_KEY` | `GET https://aniket.aegishealthai.co.in/api/health` (`aiConfigured: true`) |
| Refresh developer manual after code changes | Run `npm run docs:sync` (or commit normally via pre-commit hook) | `npm run docs:check` |
