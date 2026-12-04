# Aniket Dhuri — Living CV & Interactive Portfolio

Live Site: [https://aniket.aegishealthai.co.in](https://aniket.aegishealthai.co.in)

Interactive portfolio, architectural blueprint hub, and **Obsidian Mini Brain** AI terminal showcasing Aniket Dhuri's flagship systems:

- **Aegis Health AI (v2.1 Live)** — Clinical multi-agent health intelligence platform (`aegishealthai.co.in`), officially backed by **NVIDIA Inception**, **Google for Startups Cloud Program**, and **AWS Activate**.
- **Deoyani Movies OTT** — Direct-to-consumer theatrical streaming platform (`deoyanimovies.com`) with Zero-Trust Multi-DRM (Widevine/FairPlay cbcs), ephemeral HMAC playback tokens, 30s 2-device concurrency mutex, and live Razorpay TVOD.
- **Anamika Tours** — Quiet-luxury multilingual AI travel platform (`anamikatours.com`) built on React 19, Cloudflare Pages & Edge Workers, MapLibre, Blender 3D dioramas, and an India DPDP-aligned Traveler Vault.
- **ArthaDesk** — Offline-first FMCG distributor billing & inventory ERP (Electron, React, local SQLite).

---

## Architecture & Zero-Client-Secret Security

Every `VITE_*` variable is compiled into public client-side JS bundles. To guarantee **zero secret leakage**:

- **Zero Client Gemini Keys:** The frontend SPA NEVER references `VITE_GEMINI_API_KEY` or calls `generativelanguage.googleapis.com` directly.
- **Cloudflare Edge AI Proxy (`workers/aniket-cv-edge`):** Bound to `aniket.aegishealthai.co.in/api/*`, this Worker holds `GEMINI_API_KEY` strictly as an encrypted server-side secret, passes it upstream only via `x-goog-api-key` headers, enforces an exact `Origin` allowlist, validates payload bounds, applies stateless per-IP rate limiting, and redacts any secret-shaped token or internal identifier before returning responses.
- **Automated Build & CI Secret Guards:** `npm run build` automatically runs `scripts/check-client-env.mjs` before (`prebuild`) and after (`postbuild`) Vite compilation, failing the build if any forbidden `VITE_*` secret, `AQ.` key, unexpected `AIza` key, private key, or internal infrastructure ID appears in `src/` or `dist/`.
- **Defense in Depth:** Strict HTTP security headers + CSP in `firebase.json`, schema-validated `firestore.rules`, pre-commit secret hook, and GitHub Actions security & dependency audits.

See [`SECURITY.md`](SECURITY.md) for the complete secrets matrix and key rotation runbook.

---

## Local Development

**Prerequisites:** Node.js 22+

```bash
# 1. Install frontend dependencies
npm ci

# 2. Copy public Firebase config template (never put GEMINI_API_KEY in VITE_*)
cp .env.example .env.local

# 3. Start local frontend dev server (proxies /api/* to http://127.0.0.1:8787)
npm run dev
```

### Edge Worker Development & Testing

```bash
cd workers/aniket-cv-edge
npm install
npm run lint
npm test

# Bind your rotated Gemini API key strictly on Cloudflare (server-side secret):
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

### Verification Commands

```bash
npm run lint          # TypeScript strict check
npm run build         # Prebuild secret guard + Vite build + postbuild dist/ secret scan
npm run check:secrets # Standalone src/ + dist/ secret & confidential-info audit
```
