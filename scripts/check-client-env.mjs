#!/usr/bin/env node
/**
 * Client-bundle secret & confidential-data guard for Aniket Dhuri Living CV.
 *
 * Every `VITE_*` variable is compiled into the public browser JavaScript bundle,
 * so it must NEVER carry a secret or Gemini API key.
 *
 * This script fails the build when:
 *   1. Source code (src/, vite.config.ts, public/resume.html) references any
 *      secret-looking `VITE_*` var (e.g. VITE_GEMINI_API_KEY), direct Gemini
 *      API endpoints, or confidential internal infrastructure IDs.
 *   2. Any `.env*` file (or referenced process env var) defines a secret-looking
 *      `VITE_*` variable.
 *   3. (`--dist`) Built output in `dist/` contains secret-shaped tokens
 *      (including Google `AQ.` service-account-bound keys, non-Firebase `AIza`
 *      keys, private keys, PATs, or internal infrastructure identifiers).
 *
 * It NEVER prints secret values — only variable names, file paths, and pattern labels.
 *
 * Usage:
 *   node scripts/check-client-env.mjs          # prebuild: env + source check
 *   node scripts/check-client-env.mjs --dist   # postbuild: also scan dist/
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SECRET_VITE_NAME =
  /SECRET|TOKEN|BEARER|PRIVATE|PASSWORD|GEMINI_API_KEY|GEMINI_KEY|SERVICE_ACCOUNT|CLOUDFLARE_API/i;
const VITE_NAME_RE = /\bVITE_[A-Z0-9_]+\b/g;

const INTERNAL_INFRA_PATTERNS = [
  ['BUNNY_INTERNAL_PULL_ZONE', /\b6505702\b/],
  ['BUNNY_INTERNAL_LIBRARY_ID', /\b747391\b/],
  ['BUNNY_ORIGIN_HOSTNAME', /\bvz-[a-z0-9-]+\.b-cdn\.net\b/i],
  ['DIRECT_CLIENT_GEMINI_ENDPOINT', /generativelanguage\.googleapis\.com/i],
];

const errors = [];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

// --- 1a. Source code & Vite config checks ---
const SRC_EXT = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const referencedViteNames = new Set();

const srcDir = path.join(ROOT, 'src');
const filesToInspect = fs.existsSync(srcDir)
  ? walk(srcDir).filter((f) => SRC_EXT.test(f) && !/__tests__|\.test\.|\.spec\./.test(f))
  : [];

const viteConfigPath = path.join(ROOT, 'vite.config.ts');
if (fs.existsSync(viteConfigPath)) filesToInspect.push(viteConfigPath);

const resumeHtmlPath = path.join(ROOT, 'public', 'resume.html');
if (fs.existsSync(resumeHtmlPath)) filesToInspect.push(resumeHtmlPath);

for (const file of filesToInspect) {
  const rel = path.relative(ROOT, file);
  const text = fs.readFileSync(file, 'utf8');

  for (const [label, re] of INTERNAL_INFRA_PATTERNS) {
    if (re.test(text)) {
      errors.push(`Disallowed pattern [${label}] detected in ${rel}`);
    }
  }

  if (rel === 'vite.config.ts' && /GEMINI_API_KEY/i.test(text)) {
    errors.push(`vite.config.ts must never reference or define GEMINI_API_KEY in client builds`);
  }

  for (const name of new Set(text.match(VITE_NAME_RE) || [])) {
    referencedViteNames.add(name);
    if (SECRET_VITE_NAME.test(name)) {
      errors.push(
        `Client source references forbidden secret-looking env var ${name} in ${rel}`
      );
    }
  }
}

// --- 1b. Dotenv & process environment checks ---
for (const file of fs.readdirSync(ROOT)) {
  if (!/^\.env(\..+)?$/.test(file)) continue;
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*#/.test(line)) continue;
    const m = line.match(/^\s*(?:export\s+)?(VITE_[A-Z0-9_]+)\s*=/);
    if (m && SECRET_VITE_NAME.test(m[1])) {
      errors.push(
        `Forbidden client env var ${m[1]} found in ${file} — VITE_* values are PUBLIC. Keep Gemini keys strictly server-side on Cloudflare Worker.`
      );
    }
  }
}

for (const name of Object.keys(process.env).filter((k) => k.startsWith('VITE_'))) {
  if (SECRET_VITE_NAME.test(name)) {
    if (referencedViteNames.has(name)) {
      errors.push(
        `Forbidden secret-looking env var ${name} is set in process.env and referenced by client source.`
      );
    } else {
      console.warn(
        `⚠ check-client-env: ignoring unreferenced ambient env var ${name} (not bundled by client).`
      );
    }
  }
}

// --- 2. Built bundle scan (--dist) ---
if (process.argv.includes('--dist')) {
  const DIST = path.join(ROOT, 'dist');
  const ALLOWED_PUBLIC_FIREBASE_KEY = (process.env.VITE_FIREBASE_API_KEY || '').trim();

  const DIST_PATTERNS = [
    ['GOOGLE_SA_BOUND_API_KEY', /\bAQ\.[0-9A-Za-z._-]{20,}\b/],
    ['PRIVATE_KEY_BLOCK', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ['GITHUB_PAT_CLASSIC', /\bgh[pousr]_[A-Za-z0-9]{36}\b/],
    ['GITHUB_PAT_FINE_GRAINED', /\bgithub_pat_[A-Za-z0-9_]{50,}\b/],
    ['WEBHOOK_SIGNING_SECRET', /\bwhsec_[A-Za-z0-9+/=]{20,}\b/],
    ['STRIPE_OR_OPENAI_SECRET', /\b(?:sk_live|rk_live|sk-proj|sk-ant)-[A-Za-z0-9_-]{16,}\b/],
    ['RAZORPAY_KEY', /\brzp_(?:live|test)_[A-Za-z0-9]{14,}\b/],
    ['SLACK_TOKEN', /\bxox[abpr]-[A-Za-z0-9-]{10,}\b/],
    ['AWS_ACCESS_KEY_ID', /\bAKIA[0-9A-Z]{16}\b/],
    ['GOOGLE_OAUTH_CLIENT_SECRET', /\bGOCSPX-[A-Za-z0-9_-]{20,}\b/],
    ['CLOUDFLARE_TOKEN', /\bcfut_[A-Za-z0-9_-]{24,}\b/],
    ...INTERNAL_INFRA_PATTERNS,
  ];

  if (!fs.existsSync(DIST)) {
    errors.push('dist/ not found — run `vite build` before `--dist`.');
  } else {
    const TEXT_EXT = /\.(js|mjs|cjs|css|html|json|map|txt|xml|webmanifest|svg)$/;
    for (const file of walk(DIST)) {
      if (!TEXT_EXT.test(file)) continue;
      const rel = path.relative(ROOT, file);
      const text = fs.readFileSync(file, 'utf8');

      for (const [label, re] of DIST_PATTERNS) {
        if (re.test(text)) {
          errors.push(`dist bundle contains [REDACTED_${label}] in ${rel}`);
        }
      }

      // Allow ONLY the explicitly configured public Firebase browser API key (if any)
      const aizaMatches = text.match(/\bAIza[0-9A-Za-z_-]{33,}\b/g) || [];
      for (const match of aizaMatches) {
        if (!ALLOWED_PUBLIC_FIREBASE_KEY || match !== ALLOWED_PUBLIC_FIREBASE_KEY) {
          errors.push(
            `dist bundle contains an unexpected Google API key [REDACTED_AIZA_KEY] in ${rel}`
          );
          break;
        }
      }
    }
  }
}

if (errors.length) {
  console.error('\n✖ check-client-env: security / confidential-info gate FAILED\n');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  console.error('\nSee SECURITY.md. Never embed Gemini API keys or internal IDs in client bundles.\n');
  process.exit(1);
}

console.log(
  `✔ check-client-env: zero secret leaks or disallowed patterns${
    process.argv.includes('--dist') ? ' across src/ and dist/' : ' across src/ and env'
  }.`
);
