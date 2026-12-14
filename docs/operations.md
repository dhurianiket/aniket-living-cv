# Operations, CI/CD, Testing & Auto-Update Guide — `aniket-living-cv`

Back to [`DEVELOPER_GUIDE.md`](../DEVELOPER_GUIDE.md).

---

## 1. Local Development Runbook

**Prerequisites:** Node.js `22+`, npm, and (for Edge Worker work) Wrangler CLI.

### Frontend Only (Uses Deterministic Local Fallback for AI)
```bash
npm ci
cp .env.example .env.local
# Populate VITE_FIREBASE_* in .env.local (NEVER put GEMINI_API_KEY in VITE_*)
npm run dev
# Serves on http://localhost:3000 (0.0.0.0)
```

### Full Stack Local Dev (Frontend + Local Cloudflare Worker)
```bash
# Terminal 1 — Edge Worker on http://127.0.0.1:8787
cd workers/aniket-cv-edge
npm ci
# Put GEMINI_API_KEY in workers/aniket-cv-edge/.dev.vars (gitignored)
npm run dev

# Terminal 2 — Vite SPA (automatically proxies /api/* -> http://127.0.0.1:8787)
npm run dev
```
- Override the local proxy target with `LOCAL_WORKER_URL=http://127.0.0.1:<port>`.
- Disable Vite HMR/watchers (e.g., in CI/automated harnesses) with `DISABLE_HMR=true`.

---

## 2. Environment Variables & Secrets Matrix (Auto-Synced)

> **Security Rule:** `.env` and `.env.local` are strictly ignored by `.gitignore` and never read by documentation tooling. Only `.env.example`, `wrangler.jsonc`, source code references, and workflow declarations are inventoried below.

<!-- AUTO-SYNC:START:env-inventory -->
| Variable / Secret Name | Scope | Primary Declaration |
| --- | --- | --- |
| `ALLOWED_ORIGINS` | Cloudflare Worker Var (`wrangler.jsonc`) | `workers/aniket-cv-edge/wrangler.jsonc` |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions Secret | `.github/workflows/firebase-hosting-merge.yml` |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions Secret | `.github/workflows/firebase-hosting-merge.yml` |
| `DISABLE_HMR` | Build / Dev Tooling | `vite.config.ts` |
| `FIREBASE_SERVICE_ACCOUNT` | GitHub Actions Secret | `.github/workflows/firebase-hosting-merge.yml` |
| `GEMINI_API_KEY` | Cloudflare Worker Secret (Server-Only) | `workers/aniket-cv-edge/src/security.ts` |
| `GITHUB_TOKEN` | GitHub Actions Built-in Token | `.github/workflows/firebase-hosting-merge.yml` |
| `LOCAL_WORKER_URL` | Build / Dev Tooling | `vite.config.ts` |
| `VITE_FIREBASE_API_KEY` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_FIREBASE_APP_ID` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_FIREBASE_MEASUREMENT_ID` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_FIREBASE_PROJECT_ID` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Public Client (`VITE_*`) | `.env.example` |
| `VITE_MINIBRAIN_API_URL` | Public Client (`VITE_*`) | `.env.example` |
<!-- AUTO-SYNC:END:env-inventory -->

---

## 3. CI/CD Deployment Pipeline

```mermaid
flowchart LR
    PR["Pull Request -> main"] --> PRJob["firebase-hosting-pull-request.yml"]
    PRJob --> PRBuild["npm ci -> lint -> build (+secret scan) -> worker lint+test"]
    PRBuild --> Preview["Firebase Hosting PR Preview (aniket-living-cv)"]

    PR --> SecJob["security-scan.yml"]
    Push["Push -> main"] --> SecJob
    SecJob --> Audit["check-client-env.mjs + npm audit (root & worker)"]

    Push --> MergeJob["firebase-hosting-merge.yml"]
    MergeJob --> Job1["Job 1: build_and_deploy (ONLY VITE_FIREBASE_* secrets)"]
    Job1 --> LiveHost["Firebase Hosting Live (target: cv / aniket-living-cv)"]
    Job1 --> Job2["Job 2: deploy_edge_worker (needs: build_and_deploy)"]
    Job2 --> WorkerTest["worker lint + vitest (9 tests)"]
    WorkerTest --> WranglerDeploy["wrangler deploy + wrangler secret put GEMINI_API_KEY"]

    PR --> DocsCheck["docs-auto-sync.yml (PR: npm run docs:check)"]
    Push --> DocsSync["docs-auto-sync.yml (main: npm run docs:sync -> auto-commit if changed)"]
```

### GitHub Actions Workflows (Auto-Synced)
<!-- AUTO-SYNC:START:workflows-matrix -->
| Workflow File | Name | Triggers | Jobs |
| --- | --- | --- | --- |
| `.github/workflows/docs-auto-sync.yml` | Auto-Sync Developer Guide | `push`, `pull_request`, `workflow_dispatch` | `docs_sync` |
| `.github/workflows/firebase-hosting-merge.yml` | Deploy to Firebase Hosting & Edge Worker on merge | `push`, `workflow_dispatch` | `build_and_deploy`, `deploy_edge_worker` |
| `.github/workflows/firebase-hosting-pull-request.yml` | Deploy to Firebase Hosting on PR | `pull_request` | `build_and_preview` |
| `.github/workflows/security-scan.yml` | Security & Secret Guard | `push`, `pull_request` | `secret_and_audit_gate` |
<!-- AUTO-SYNC:END:workflows-matrix -->

---

## 4. Manual Deployment & Secret Rotation Runbook

### Deploy Firebase Hosting & Firestore Rules Manually
```bash
# Export VITE_FIREBASE_API_KEY in shell so postbuild --dist scan allowlists your public Firebase key
export VITE_FIREBASE_API_KEY="<your-public-firebase-api-key>"
npm run lint
npm run build
npx firebase-tools deploy --only hosting:cv,firestore:rules --project aegis-health-app-90697
```

### Deploy Cloudflare Edge Worker Manually
```bash
cd workers/aniket-cv-edge
npm run lint
npm test
npx wrangler secret put GEMINI_API_KEY   # Paste server-side Gemini key when prompted
npx wrangler deploy
```

### Verify Live Production Health
```bash
curl -i https://aniket.aegishealthai.co.in/api/health
# Expect: HTTP 200, { "ok": true, "service": "aniket-cv-edge", "aiConfigured": true, ... }
# Headers: Strict-Transport-Security, X-Content-Type-Options: nosniff, Cache-Control: no-store
```

---

## 5. Testing Matrix

| Scope | Command | Framework | What Is Verified |
| --- | --- | --- | --- |
| Root TypeScript | `npm run lint` | `tsc --noEmit` | Type safety across `src/` |
| Client Bundle Security | `npm run check:secrets` | `scripts/check-client-env.mjs --dist` | Zero leaked secrets, forbidden `VITE_*` vars, unexpected `AIza*` keys, or internal IDs in `src/` and `dist/` |
| Worker TypeScript | `cd workers/aniket-cv-edge && npm run lint` | `tsc --noEmit` (strict) | Strict TS across Worker `src/` |
| Worker Unit & Security Tests | `cd workers/aniket-cv-edge && npm test` | Vitest (`worker.test.ts`) | 9 tests covering `/api/health`, CORS `403`, `415`/`400` validation, missing-key fallback, `x-goog-api-key` header, 13-pattern redactor, prompt-injection guardrail, `Sec-Fetch-Site: cross-site` block, and security headers |
| Documentation Sync Check | `npm run docs:check` | `scripts/sync-docs.mjs --check` | Ensures `DEVELOPER_GUIDE.md` and `docs/*.md` match live source code with zero drift |

*Note:* The root SPA currently has no frontend unit/E2E test runner in `package.json`; automated runtime tests reside in `workers/aniket-cv-edge`.

---

## 6. Auto-Update Documentation System

To keep this manual permanently accurate without manual upkeep or AI hallucinations, deterministic sync markers (`<!-- AUTO-SYNC:START:<id> -->` ... `<!-- AUTO-SYNC:END:<id> -->`) are embedded across `DEVELOPER_GUIDE.md` and `docs/*.md` and updated by [`scripts/sync-docs.mjs`](../scripts/sync-docs.mjs).

### What Auto-Updates Automatically
| Block ID | Target File | Extracted Directly From |
| --- | --- | --- |
| `meta-snapshot` | `DEVELOPER_GUIDE.md` | `package.json`, `workers/aniket-cv-edge/package.json`, `src/` file counts, `public/` asset counts |
| `component-inventory` | `docs/architecture.md` | `src/components/*.tsx`, `src/hooks/*.ts`, `src/lib/*.ts`, `src/services/*.ts` (paths, line counts, exported symbols) |
| `scripts-table` | `docs/architecture.md` | `package.json` & `workers/aniket-cv-edge/package.json` `scripts` |
| `deps-table` | `docs/architecture.md` | `package.json` & `workers/aniket-cv-edge/package.json` `dependencies` & `devDependencies` |
| `firestore-rules-matrix` | `docs/database.md` | `firestore.rules` (all `match` blocks, allow clauses, helper functions) & `firestore.indexes.json` |
| `api-routes-matrix` | `docs/api.md` | `workers/aniket-cv-edge/wrangler.jsonc`, `src/index.ts` (`GEMINI_MODELS`, routes, timeouts), `src/security.ts` (limits, headers, origins) |
| `hosting-headers-matrix` | `docs/security.md` | `firebase.json` (rewrites, cache rules, CSP & HTTP security headers) |
| `env-inventory` | `docs/operations.md` | `.env.example`, `src/` `VITE_*` scan, `vite.config.ts`, `wrangler.jsonc`, Worker `WorkerEnv`, `.github/workflows/*.yml` (never reads `.env`) |
| `workflows-matrix` | `docs/operations.md` | `.github/workflows/*.yml` (names, triggers, jobs) |

### Automatic Triggers
1. **Manual Sync:** `npm run docs:sync` (updates files in-place; idempotent when nothing changed).
2. **Drift Verification:** `npm run docs:check` (exits `1` if any auto-synced block is stale).
3. **Local Git Pre-Commit Hook (`.git/hooks/pre-commit`):** Automatically runs `node scripts/sync-docs.mjs`, stages any updated doc files, and then runs the full staged-diff secret scan + `check-client-env.mjs` so auto-synced docs are always scanned before commit.
4. **GitHub Actions (`.github/workflows/docs-auto-sync.yml`):**
   - On `push` to `main`: runs `npm run docs:sync` and commits updated docs (`chore(docs): auto-sync developer guide with codebase [skip ci]`) if drifted.
   - On `pull_request`: runs `npm run docs:check` to catch documentation drift before merge.

---

## 7. Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Mini Brain shows `GROUNDED ENGINE · ZERO-LEAK` instead of `EDGE GEMINI` | Running on `aniket-living-cv.web.app` preview (no `/api/*` Cloudflare route), local Worker not running, or `GEMINI_API_KEY` missing on Cloudflare | Run `npx wrangler dev` locally, or set `GEMINI_API_KEY` via `npx wrangler secret put GEMINI_API_KEY` and visit `https://aniket.aegishealthai.co.in` |
| `npm run build` fails on `postbuild` with `unexpected AIza key in dist/` | `VITE_FIREBASE_API_KEY` is in `.env` / `.env.local` but not exported in shell `process.env` | Run `export VITE_FIREBASE_API_KEY="<key>"` before `npm run build` |
| 3D Hero or Skill Galaxy renders 2D fallback | OS `prefers-reduced-motion: reduce` enabled, manual Reduce Motion toggle active, or software-only WebGL (`failIfMajorPerformanceCaveat: true`) | Disable Reduce Motion toggle in Header or enable hardware acceleration in browser settings |
| Replacing `public/aniket-portrait.jpg` doesn't reflect immediately | `firebase.json` serves `**/*.jpg` with `max-age=31536000, immutable` | Rename image file (e.g., `aniket-portrait-v2.jpg`) and update `Header.tsx`, `Hero.tsx`, `About.tsx` |
