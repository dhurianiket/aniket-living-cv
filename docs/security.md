# Security Architecture & Hardening — `aniket-living-cv`

Back to [`DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md). See also [`SECURITY.md`](../SECURITY.md) for the key rotation runbook.

---

## 1. Defense-in-Depth Architecture

`aniket-living-cv` is engineered around a **Zero-Client-Secret Trust Boundary**. Because Vite compiles every `VITE_*` variable into public browser assets, all privileged credentials (`GEMINI_API_KEY`, Cloudflare/Firebase deploy tokens) are strictly isolated from client source and build pipelines.

```mermaid
flowchart TB
    subgraph DevGates["Layer 1: Developer & CI/CD Secret Gates"]
        PreCommit[".git/hooks/pre-commit (9 Secret Regexes + check-client-env.mjs)"]
        BuildGuard["scripts/check-client-env.mjs (prebuild src/ + postbuild dist/ 11 Patterns)"]
        CIScan["GitHub Actions security-scan.yml (npm audit + env guard)"]
        JobIso["CI Job Isolation: GEMINI_API_KEY never enters Firebase Hosting build job"]
    end

    subgraph Transport["Layer 2: Browser Transport & CSP (firebase.json)"]
        CSP["Strict CSP: script-src 'self' + GA4/CF RUM (zero 'unsafe-inline'), frame-ancestors 'none', object-src 'none', base-uri 'none'"]
        SecHdrs["HSTS + nosniff + X-Frame-Options DENY + COOP + CORP + Permissions-Policy"]
        XSS["Zero dangerouslySetInnerHTML + isSafeHref() URL allowlist + _honey form trap"]
    end

    subgraph EdgeDef["Layer 3: Cloudflare Edge Worker (aniket-cv-edge)"]
        OriginGate["Exact Origin Allowlist + Sec-Fetch-Site Fetch Metadata"]
        BodyGate["Content-Type JSON (415) + Streaming 12KB Cap (413) + Control-Char Strip"]
        RateGate["SHA-256 IP+Minute Bucket via caches.default (20 req/min -> 429)"]
        ProbeGate["Prompt-Injection & Secret-Probe Refusal (SECURITY_PROBE_RE)"]
        RedactGate["13-Pattern Output Redactor + Malicious Link Neutralizer"]
        NoDevURL["workers_dev: false + preview_urls: false"]
    end

    subgraph DBDef["Layer 4: Cloud Firestore Rules (firestore.rules)"]
        DenyAll["Global Default Deny: match /{document=**} -> false"]
        WriteOnly["contacts / analytics / scans: create-only (read/update/delete = false)"]
        SchemaGate["Exact Key Whitelists + Length/Email Regex + Enum + timestamp == request.time"]
    end

    DevGates --> Transport
    Transport --> EdgeDef
    Transport --> DBDef
```

---

## 2. Layer-by-Layer Controls (Verified in Code)

### 2.1 Zero-Client-Secret Boundary & Automated Build Gates
- **Vite Isolation (`vite.config.ts:9-10`):** Zero `define` secret injection; `GEMINI_API_KEY` is never prefixed with `VITE_*`.
- **Prebuild & Postbuild Scanner (`scripts/check-client-env.mjs:1-181`):**
  - Scans all non-test JS/TS files in `src/`, `vite.config.ts`, `public/resume.html`, root `.env*`, and `process.env` (`VITE_*`).
  - Blocks secret-named `VITE_*` variables matching `/SECRET|TOKEN|BEARER|PRIVATE|PASSWORD|GEMINI_API_KEY|GEMINI_KEY|SERVICE_ACCOUNT|CLOUDFLARE_API/i`.
  - Blocks direct client references to `generativelanguage.googleapis.com` and confidential internal CDN/infrastructure identifiers.
  - Rejects any occurrence of `GEMINI_API_KEY` inside `vite.config.ts`.
  - On `--dist` (`postbuild`), scans all text files in `dist/` (`.js`, `.mjs`, `.cjs`, `.css`, `.html`, `.json`, `.map`, `.txt`, `.xml`, `.webmanifest`, `.svg`) against 11 secret token formats (`AQ.*`, PEM private keys, `gh[pousr]_*`, `github_pat_*`, `whsec_*`, `sk_live`/`rk_live`/`sk-proj`/`sk-ant`, `rzp_*`, `xox*`, `AKIA*`, `GOCSPX-*`, `cfut_*`), confidential infra patterns, and any `AIza*` key not strictly matching `process.env.VITE_FIREBASE_API_KEY`.
- **Local Pre-Commit Hook (`.git/hooks/pre-commit`):** Scans staged `git diff --cached` additions against 9 secret regexes and executes `node scripts/check-client-env.mjs` before allowing commits.
- **GitHub Actions Job Isolation (`.github/workflows/firebase-hosting-merge.yml`):**
  - `build_and_deploy` receives **only** the 7 public `VITE_FIREBASE_*` keys and authenticates to Google Cloud via Keyless GitHub OIDC Workload Identity Federation (zero static service account JSON keys).
  - `deploy_edge_worker` runs in a separate job (`needs: build_and_deploy`) and pipes `secrets.GEMINI_API_KEY` directly into `wrangler secret put GEMINI_API_KEY`.

### 2.2 Cloudflare Edge Worker Security (`workers/aniket-cv-edge/src/security.ts`)
- **Surface Reduction (`wrangler.jsonc:11-12`):** `workers_dev: false` and `preview_urls: false` prevent bypassing custom domain routing or hitting orphaned preview endpoints.
- **Origin & Fetch Metadata Enforcement (`security.ts:85-128`):**
  - Rejects disallowed `Origin` headers with `403`.
  - Enforces `Sec-Fetch-Site`: allows absent, `same-origin`, `same-site`, or `none`; allows `cross-site` **only** when a non-empty, allowlisted `Origin` header is present.
- **Payload Hardening (`security.ts:130-231`):**
  - Requires `Content-Type: application/json` (`415`).
  - Streams request body via `request.body.getReader()` enforcing a hard `12,288`-byte cap even if `Content-Length` is omitted or spoofed (`413`).
  - Decodes UTF-8 with `{ fatal: true }`, strips null/non-printable control characters, enforces `prompt` `1..800` chars, caps `history` to last `8` turns × `1,200` chars.
- **Prompt-Injection & Secret-Exfiltration Guardrail (`security.ts:47-60`, mirrored in `geminiService.ts:62-63`):**
  - Intercepts requests matching `SECURITY_PROBE_RE` (API keys, secrets, env vars, system prompt extraction, jailbreaks, internal IDs, service accounts, tokens) and returns `SECURITY_PROBE_REFUSAL` without calling Gemini.
- **Output Sanitization (`security.ts:31-45, 233-241`):**
  - `sanitizeModelOutput()` redacts 13 token/identifier patterns (Google `AIza*`, `AQ.*`, GitHub PATs, `sk-*`, `AKIA*`, `GOCSPX-*`, `whsec_*`, `rzp_*`, PEM private keys, legacy CDN Pull Zone/Library IDs, `vz-*.b-cdn.net`, and `aegis-health-app-90697`) to `[REDACTED]`.
  - Rewrites `javascript:`, `data:`, and `vbscript:` Markdown links to `(#blocked-link)`.
- **Stateless Edge Rate Limiting (`security.ts:247-285`):**
  - Hashes `CF-Connecting-IP` (fallback `X-Forwarded-For`) + 1-minute UTC epoch bucket with `SHA-256` (so raw client IPs are never stored as cache keys) and stores a counter in Cloudflare `caches.default` (TTL 65s, max `20 req/min/IP`, returns `429` + `Retry-After`).
- **Hardened API Response Headers (`security.ts:64-72`):** `HSTS`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy`.

### 2.3 Browser Transport, XSS & Spam Controls
- **Zero `dangerouslySetInnerHTML`:** `ObsidianMiniBrain.tsx:26-36` renders Markdown via a custom React tokenizer and validates all anchor links through `isSafeHref()` (permitting only `/`, `#`, `https:`, `http:`, `mailto:`).
- **Contact Form Anti-Spam (`ProofContact.tsx:53, 98-106, 559-568`):** Hidden `_honey` honeypot field returns a fake success state silently without invoking Firestore or FormSubmit.
- **Firebase Hosting Security Headers & CSP (`firebase.json:17-53`):** Auto-synced below.
- **Zero-Inline GA4 & Cloudflare RUM (`public/ga-init.js`, `public/sitemap.xml`):** Loads GA4 (`G-KKGF16H7CY`, Consent Mode v2, zero-ad, localhost/127.0.0.1 excluded) via an external same-origin script so `script-src` never requires `'unsafe-inline'`, alongside Cloudflare Insights RUM beacons and `public/sitemap.xml` referenced by `public/robots.txt`.

### 2.4 Firestore Data Protection (`firestore.rules`)
- Default-deny catch-all at root (`match /{document=**} { allow read, write: if false; }`).
- Write-only isolation on `contacts`, `analytics`, and `scans` ensures visitor emails/messages are unreadable by any browser client.
- Exact key whitelists, regex validation, enum constraints, and `== request.time` server timestamp checks.

---

## 3. Firebase Hosting Headers & CSP Matrix (Auto-Synced)

<!-- AUTO-SYNC:START:hosting-headers-matrix -->
### Hosting Rewrites (`firebase.json`)
| Source Glob | Destination |
| --- | --- |
| `**` | `/index.html` |

### Security & Caching Headers (`firebase.json`)
| Source Glob | Header | Value |
| --- | --- | --- |
| `**` | `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `**` | `X-Content-Type-Options` | `nosniff` |
| `**` | `X-Frame-Options` | `DENY` |
| `**` | `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `**` | `Cross-Origin-Opener-Policy` | `same-origin-allow-popups` |
| `**` | `Cross-Origin-Resource-Policy` | `same-origin` |
| `**` | `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `**` | `Content-Security-Policy` | `default-src 'self'; script-src 'self' https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https://aniket.aegishealthai.co.in https://formsubmit.co https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firebaseinstallations.googleapis.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com https://cloudflareinsights.com; form-action 'self' https://formsubmit.co; frame-ancestors 'none'; base-uri 'none'; object-src 'none'; upgrade-insecure-requests` |
| `**/*.@(js\|css)` | `Cache-Control` | `public, max-age=31536000, immutable` |
| `**/*.@(jpg\|jpeg\|gif\|png\|svg\|webp\|woff\|woff2\|ttf\|otf)` | `Cache-Control` | `public, max-age=31536000, immutable` |
| `/Aniket_Dhuri_Executive_Resume.pdf` | `Cache-Control` | `public, max-age=3600, must-revalidate` |
| `/ga-init.js` | `Cache-Control` | `public, max-age=3600, must-revalidate` |
<!-- AUTO-SYNC:END:hosting-headers-matrix -->

---

## 4. Verified Security Observations & Hardening Backlog

Every item below was observed directly in code during codebase audit (zero speculation):

| Priority | Area | Grounded Code Finding | Recommended Hardening |
| --- | --- | --- | --- |
| **Medium** | Firestore Abuse Protection | `firestore.rules:152-170` allows unauthenticated `create` on `analytics`, `contacts`, and `scans` without Firebase App Check or write-rate caps. | Enable Firebase App Check (reCAPTCHA Enterprise or Turnstile custom provider) on Firestore if spam writes increase. |
| **Medium** | Edge Rate Limiter Atomicity & Scope | `workers/aniket-cv-edge/src/security.ts:247-285` uses `caches.default` (per-PoP, non-atomic read-modify-write, fails open if cache unavailable). | Migrate to Cloudflare's native `ratelimits` binding in `wrangler.jsonc` or Durable Object counter for stronger burst resistance. |
| **Medium** | Origin-Less Direct POSTs | `security.ts:93-95, 120` allows requests with no `Origin` and no `Sec-Fetch-Site` (for CLI `/api/health` checks), which also permits direct `curl` POSTs to `/api/minibrain` up to 20/min/IP. | Optionally restrict origin-less access to `GET /api/health` or require a Turnstile token on `POST /api/minibrain` if bot abuse occurs. |
| **Low** | `analytics.metadata` Map Values | `firestore.rules:91-94` caps `metadata` at `<= 10` keys without restricting individual value sizes/types (bounded only by Firestore's 1 MiB doc limit). | Restrict `metadata` values or drop `metadata` if unused (`ObsidianMiniBrain.tsx:255` omits it). |
| **Low** | Worker `500` CORS Headers | `workers/aniket-cv-edge/src/index.ts:301-307` emits `SECURITY_HEADERS` on unhandled `500` errors without `cors.headers`. | Include resolved `cors.headers` on the catch-block `500` response. |
| **Low** | Local `--dist` Scan & `.env` | `scripts/check-client-env.mjs:122` checks `process.env.VITE_FIREBASE_API_KEY` only (not `.env` files), causing local `npm run build` to flag real `AIza*` keys unless exported in shell env. | Load `VITE_FIREBASE_API_KEY` from `.env`/`.env.local` in `check-client-env.mjs` for consistent local parity with CI. |
| **Low** | Unhashed Portrait Caching | `firebase.json:64-70` caches `**/*.jpg` with `max-age=31536000, immutable`, covering unhashed `/aniket-portrait.jpg`. | Use a versioned filename (e.g., `aniket-portrait.v2.jpg`) or add a shorter cache header rule when replacing the portrait. |
| **Info** | Unused Firebase Auth & Feature Flags | `src/lib/firebase.ts:30` initializes `getAuth()` and `vite.config.ts:21` bundles `firebase/auth`, though no component uses Auth; `useFeatureFlags()` is also unreferenced. | Keep if planned, or remove `firebase/auth` from `firebase.ts` and `vite.config.ts` to trim bundle size. |
