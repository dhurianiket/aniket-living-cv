# Security & Secrets Policy (`aniket-living-cv`)

## Zero-Client-Secret Architecture

Every `VITE_*` environment variable is compiled into the public browser JavaScript bundle served from `https://aniket.aegishealthai.co.in/assets/*.js`. Therefore:

- **`GEMINI_API_KEY` MUST NEVER use a `VITE_` prefix** and MUST NEVER be passed to Vite or Firebase Hosting build steps.
- All Obsidian Mini Brain AI inference is proxied server-side through the dedicated Cloudflare Worker `aniket-cv-edge` (`aniket.aegishealthai.co.in/api/minibrain`).
- The Worker stores `GEMINI_API_KEY` exclusively as an encrypted Cloudflare Worker secret (`wrangler secret put GEMINI_API_KEY`), passes it upstream strictly via the `x-goog-api-key` HTTP header (never in URL query parameters), enforces an exact `Origin` allowlist, validates payload size/shape, applies stateless per-IP rate limiting, and redacts any secret-shaped token or internal identifier before returning responses.

## Allowed Public Client Variables (`VITE_*`)

| Variable | Visibility | Notes |
| --- | --- | --- |
| `VITE_FIREBASE_*` | Public by design | Standard Firebase Web SDK identifiers. Data access is enforced by `firestore.rules`. Never place Admin SDK credentials or service account JSON in `VITE_*`. |
| `VITE_MINIBRAIN_API_URL` | Public (optional) | Defaults to same-origin `/api/minibrain`. Only override for local Worker development. |

## Forbidden Client Variables

`VITE_GEMINI_API_KEY`, `VITE_SECRET*`, `VITE_*TOKEN*`, `VITE_*PRIVATE*`, `VITE_*PASSWORD*`, `VITE_FIREBASE_SERVICE_ACCOUNT`, `VITE_CLOUDFLARE_API_TOKEN`.

## Automated Security Gates

1. **Prebuild & Postbuild Bundle Guard:** `npm run build` automatically executes `scripts/check-client-env.mjs` before and after Vite compilation, failing the build if any forbidden `VITE_*` variable, `AQ.` service-account-bound key, unexpected `AIza` key, private key block, direct `generativelanguage.googleapis.com` client call, or confidential internal infrastructure ID is present.
2. **Pre-commit Hook:** `.git/hooks/pre-commit` blocks committing API keys (`AIza...`, `AQ....`, `ghp_`, `github_pat_`, `cfut_`, `rzp_`, `sk-`, private keys).
3. **CI/CD Security Workflow:** GitHub Actions runs `tsc --noEmit`, Worker unit tests, `npm run build` (including `check-client-env.mjs --dist`), and keeps `GEMINI_API_KEY` isolated strictly to the Cloudflare Worker deploy job — never passed into the Firebase Hosting SPA build.
4. **HTTP Security Headers:** Configured in `firebase.json` (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
5. **Firestore Security Rules:** Strict schema, key-count, size, enum, and `request.time` validation on all append-only collections (`analytics`, `contacts`, `scans`), with global default deny.

## Rotating Compromised Keys

If a Gemini or GCP API key is ever exposed:
1. Revoke and delete the compromised key immediately in Google Cloud Console.
2. Create a new **API-restricted** Gemini key (restrict strictly to Generative Language API; avoid binding privileged service accounts to browser-facing services).
3. Store it **only** as a server-side secret:
   - Cloudflare Worker: `cd workers/aniket-cv-edge && npx wrangler secret put GEMINI_API_KEY`
   - GitHub Actions Secret (for CI Worker sync): `GEMINI_API_KEY` (and **delete** any legacy `VITE_GEMINI_API_KEY` secret from GitHub Actions).
