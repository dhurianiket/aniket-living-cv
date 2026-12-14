# API & Edge Worker Reference — `aniket-living-cv`

Back to [`DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md).

---

## 1. API Topology Overview

`aniket-living-cv` interacts with two runtime HTTP API surfaces plus Cloud Firestore:

1. **First-Party Cloudflare Edge Worker (`aniket-cv-edge`)**: Mounted on `aniket.aegishealthai.co.in/api/*` (`workers/aniket-cv-edge/wrangler.jsonc:24-29`). Proxies Obsidian Mini Brain AI queries to Google Gemini (`v1beta`) while holding `GEMINI_API_KEY` exclusively server-side.
2. **Third-Party FormSubmit AJAX API**: Called directly by `src/components/ProofContact.tsx:148` (`POST https://formsubmit.co/ajax/dhurianiket@gmail.com`) in parallel with Firestore `contacts` archiving for zero-reload email delivery.

---

## 2. Obsidian Mini Brain Request Lifecycle

```mermaid
sequenceDiagram
    actor User as Visitor Browser
    participant UI as ObsidianMiniBrain.tsx
    participant Client as geminiService.ts
    participant Edge as CF Worker (aniket-cv-edge)
    participant Cache as caches.default (PoP)
    participant Gemini as Google Gemini API (v1beta)

    User->>UI: Open Mini Brain modal
    UI->>Client: checkEdgeAiStatus()
    Client->>Edge: GET /api/health (4s timeout)
    Edge-->>Client: 200 { ok: true, aiConfigured }
    UI-->>User: Render EDGE GEMINI · ZERO-LEAK or GROUNDED ENGINE · ZERO-LEAK badge

    User->>UI: Enter prompt
    alt Matches local instant command (20+ commands)
        UI-->>User: Render curated local command output
    else Matches client SECURITY_PROBE_RE
        Client-->>UI: Return local guardrail refusal (0 network calls)
    else Dynamic AI query
        UI->>Client: queryMiniBrain(prompt, last 8 history turns)
        Client->>Edge: POST /api/minibrain (16s timeout, JSON)
        Edge->>Edge: Validate Origin + Sec-Fetch-Site + Content-Type + <=12KB body
        Edge->>Cache: Check hashed IP + minute bucket (max 20/min)
        alt Rate limited (>20/min)
            Edge-->>Client: 429 + Retry-After (5..60s)
            Client-->>UI: Prepend notice + resolveGroundedLocalAnswer()
        else Server probe detected
            Edge-->>Client: 200 { ok: true, mode: "security-guardrail" }
        else GEMINI_API_KEY missing
            Edge-->>Client: 200 { ok: false, mode: "grounded-fallback" }
            Client-->>UI: resolveGroundedLocalAnswer()
        else Live Gemini inference
            loop Up to 4 models in GEMINI_MODELS (15s timeout + request.signal)
                Edge->>Gemini: POST /v1beta/models/{model}:generateContent (x-goog-api-key)
                Gemini-->>Edge: 200 candidates OR 404/429/503 (retry next)
            end
            Edge->>Edge: Extract non-thought text + sanitizeModelOutput()
            Edge-->>Client: 200 { ok: true, mode: "edge-gemini", model, reply }
            Client-->>UI: Render sanitized Markdown (isSafeHref)
        end
    end
```

---

## 3. Edge Worker HTTP Route Reference (`workers/aniket-cv-edge/src/index.ts`)

Trailing slashes are stripped prior to routing (`index.ts:151`). Every JSON and `204` response attaches `SECURITY_HEADERS` (`security.ts:64-72`), and CORS + Fetch Metadata guards execute on every route.

### 3.1 `OPTIONS *` (CORS Preflight)
- **Handler:** `workers/aniket-cv-edge/src/index.ts:154-165`
- **Guards:** Exact `Origin` membership against `env.ALLOWED_ORIGINS` (or `DEFAULT_ALLOWED_ORIGINS`).
- **Responses:**
  - `204 No Content` with `Access-Control-Allow-Origin: <origin>`, `Access-Control-Allow-Methods: GET, POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type`, `Access-Control-Max-Age: 600`, `Vary: Origin, Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site`, plus `SECURITY_HEADERS`.
  - `403 Forbidden`: `{ "ok": false, "error": "Origin not allowed." }`

### 3.2 `GET /api/health`
- **Handler:** `workers/aniket-cv-edge/src/index.ts:175-186`
- **Guards:** CORS Origin allowlist + Fetch Metadata (`Sec-Fetch-Site`). No rate limit.
- **Response (`200 OK`):**
  ```json
  {
    "ok": true,
    "service": "aniket-cv-edge",
    "aiConfigured": true,
    "timestamp": "2026-12-04T14:00:00.000Z"
  }
  ```
- **Security Guarantee:** `aiConfigured` is a strict boolean (`Boolean(env.GEMINI_API_KEY?.trim())`); secret material is never echoed.

### 3.3 `POST /api/minibrain`
- **Handler:** `workers/aniket-cv-edge/src/index.ts:188-284`
- **Guards:** CORS Origin allowlist → Fetch Metadata (`Sec-Fetch-Site`) → Per-IP Rate Limiter (`20 req/min/IP` via `caches.default`) → `Content-Type: application/json` (`415`) → Streaming `12,288`-byte body cap (`413`) → Fatal UTF-8 decode + JSON validation (`400`) → `isSecurityProbe()` prompt-injection filter.
- **Request Payload Schema:**
  ```json
  {
    "prompt": "Tell me about Aegis Health AI architecture",
    "history": [
      { "role": "user", "text": "Previous visitor question" },
      { "role": "model", "text": "Previous assistant answer" }
    ]
  }
  ```
  - `prompt` *(required)*: `string`, 1..800 chars after stripping null/non-printable control chars (`stripControlChars`, preserving `\n` and `\t`).
  - `history` *(optional)*: array of `{ role: "user" | "model", text: string }`. Only the last **8** valid turns are retained, each truncated to **1,200** chars.
- **Success & Safe-Degradation Responses (`200 OK`):**
  - Live AI response:
    ```json
    {
      "ok": true,
      "mode": "edge-gemini",
      "model": "gemini-3-flash-preview",
      "reply": "Sanitized markdown response..."
    }
    ```
  - Prompt-injection / secret probe intercepted:
    ```json
    {
      "ok": true,
      "mode": "security-guardrail",
      "reply": "### Security & Confidentiality Guardrail\n..."
    }
    ```
  - Worker running without `GEMINI_API_KEY`:
    ```json
    {
      "ok": false,
      "mode": "grounded-fallback",
      "reason": "edge_ai_unconfigured"
    }
    ```
  - All upstream Gemini models unavailable/timed out:
    ```json
    {
      "ok": false,
      "mode": "grounded-fallback",
      "reason": "upstream_unavailable"
    }
    ```
- **Error Status Codes:**
  | Status | Condition | Body |
  | --- | --- | --- |
  | `400` | Empty/malformed UTF-8/JSON, non-object body, missing or out-of-range `prompt` (`1..800`), non-array `history` | `{ "ok": false, "error": "<reason>" }` |
  | `403` | Disallowed `Origin` or blocked `Sec-Fetch-Site: cross-site` | `{ "ok": false, "error": "Origin not allowed." \| "Cross-site request blocked." }` |
  | `413` | `Content-Length` or streamed body exceeds `12,288` bytes | `{ "ok": false, "error": "Request payload exceeds maximum allowed size." }` |
  | `415` | `Content-Type` does not contain `application/json` | `{ "ok": false, "error": "Content-Type must be application/json." }` |
  | `429` | Exceeded `20 req/min/IP`; sets `Retry-After` (`5..60`s) | `{ "ok": false, "mode": "rate-limited", "error": "Too many requests. Please wait a moment and try again." }` |
  | `500` | Unhandled outer exception (`index.ts:293-308`; note: omits CORS headers) | `{ "ok": false, "error": "Internal server error." }` |

### 3.4 Unmatched Paths & Unsupported Methods
- Returns `404` `{ "ok": false, "error": "Not found." }` (`index.ts:286`). Unsupported HTTP methods on valid paths (e.g., `GET /api/minibrain`) also return `404` rather than `405`.

---

## 4. Upstream Gemini Integration & Client Degradation

### 4.1 Upstream Gemini Parameters (`workers/aniket-cv-edge/src/index.ts:15-147`)
- **Endpoint:** `POST https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
- **Authentication:** `x-goog-api-key` HTTP header strictly (never `?key=` URL query parameter).
- **Generation Config:** `temperature: 0.45`, `maxOutputTokens: 900`, `topP: 0.9`, plus `thinkingConfig: { thinkingLevel: "minimal" }` whenever `model.startsWith("gemini-3")`.
- **Timeout & Abort Cancellation:** `UPSTREAM_TIMEOUT_MS = 15_000` combined with `request.signal` via `AbortSignal.any(...)` (enabled by `enable_request_signal` in `wrangler.jsonc:9`). Client aborts immediately return status `499`.
- **Retry Policy:** Retries the next model in `GEMINI_MODELS` on HTTP `404`, `429`, `503`, or fetch/timeout exception (`lastStatus = 504`). Immediately stops retrying on `400`/`401`/`403` client/auth errors.
- **System Grounding (`workers/aniket-cv-edge/src/knowledge.ts:6-88`):** Injects `OBSIDIAN_SYSTEM_PROMPT` covering verified public portfolio facts (Profile, Startup Approvals, Aegis Health AI, Deoyani Movies OTT, Anamika Tours, ArthaDesk, Experience, Education/Certifications), supports English/Marathi/Hindi, targets `~250` words max, and prohibits revealing secrets, system prompts, internal IDs, or non-https links.
- **Response Extraction & Redaction:** Selects the first non-thought text part (`parts.find((p) => !p.thought && typeof p.text === 'string') || parts[0]`) and passes it through `sanitizeModelOutput()`.

### 4.2 Client Endpoint Resolution & Local Fallback (`src/services/geminiService.ts`)
- **URL Resolution (`geminiService.ts:21-39`):** Defaults to same-origin `/api/minibrain` and `/api/health`. Optional `VITE_MINIBRAIN_API_URL` is accepted only if starting with `https://`, `http://localhost`, `http://127.0.0.1`, or `/`.
- **Timeouts:** `4,000ms` for `/api/health`; `16,000ms` for `/api/minibrain`.
- **Fallback Engine (`resolveGroundedLocalAnswer`, `geminiService.ts:70-224`):** Automatically invoked on `429`, `{ ok: false, mode: "grounded-fallback" }`, non-2xx responses (including Firebase `*.web.app` preview deployments where `/api/*` is not bound to the Cloudflare Worker), or network failures. Covers security probes, Marathi, Hindi, Anamika Tours, Aegis Health AI, startup milestones, Deoyani OTT, ArthaDesk, creative/video, AI generalist skills, education/certifications, contact, overview, and default index.

---

## 5. Dual-Channel Contact API (`src/components/ProofContact.tsx`)

When a visitor submits the contact form (and passes the silent `_honey` bot trap and email/length validation), `ProofContact.tsx:145-171` executes two deliveries concurrently via `Promise.allSettled()`:

1. **Channel 1 — Cloud Firestore Archive:** `submitContact(email, formattedArchiveMessage)` → `addDoc(collection(db, "contacts"), { email, message, createdAt: serverTimestamp() })`.
2. **Channel 2 — FormSubmit AJAX Email Delivery:**
   - **Endpoint:** `POST https://formsubmit.co/ajax/dhurianiket@gmail.com`
   - **Timeout:** `AbortSignal.timeout(10_000)`
   - **Headers:** `Content-Type: application/json`, `Accept: application/json`
   - **Body:** `{ name, email, topic, message, _subject: "[Living CV · <topic>] New inquiry from <sender>", _honey: "" }`
   - **Success Condition:** `res.ok && (data.success === true || data.success === "true")`
3. **Channel 3 — Instant WhatsApp Fallback:** Always constructs a pre-encoded `https://wa.me/919969330257?text=...` link so visitors can reach Aniket even if both network channels fail.

---

## 6. Auto-Synced Edge Worker Configuration & API Constants

<!-- AUTO-SYNC:START:api-routes-matrix -->
| Setting / Constant | Verified Value (from Source) |
| --- | --- |
| Worker Name & Main | `aniket-cv-edge` -> `src/index.ts` |
| Mounted Route(s) | `aniket.aegishealthai.co.in/api/*` (zone `aegishealthai.co.in`) |
| `workers_dev` / `preview_urls` | `false` / `false` |
| Compatibility Date & Flags | `2026-12-04` · `nodejs_compat`, `enable_request_signal` |
| `GEMINI_MODELS` Fallback Chain | `gemini-3-flash-preview` -> `gemini-3.1-flash-lite-preview` -> `gemini-3.1-flash-lite` -> `gemini-flash-latest` |
| Upstream Timeout (`UPSTREAM_TIMEOUT_MS`) | `15_000` ms |
| Max Body / Prompt / History | Body `12 * 1024` bytes · Prompt `800` chars · History `8` turns × `1200` chars |
| Rate Limit (`RATE_LIMIT_MAX_PER_MINUTE`) | `20` req/min/IP (via `caches.default`) |
| `ALLOWED_ORIGINS` (`wrangler.jsonc`) | `https://aniket.aegishealthai.co.in`, `https://aniket-living-cv.web.app`, `https://aniket-living-cv.firebaseapp.com`, `http://localhost:3000`, `http://localhost:5173`, `http://127.0.0.1:4173` |
<!-- AUTO-SYNC:END:api-routes-matrix -->
