export interface HistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface ValidatedMiniBrainRequest {
  prompt: string;
  history: HistoryTurn[];
}

export interface WorkerEnv {
  GEMINI_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://aniket.aegishealthai.co.in',
  'https://aniket-living-cv.web.app',
  'https://aniket-living-cv.firebaseapp.com',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:4173',
];

const MAX_BODY_BYTES = 12 * 1024;
const MAX_PROMPT_LENGTH = 800;
const MAX_HISTORY_TURNS = 8;
const MAX_HISTORY_TURN_LENGTH = 1200;
const RATE_LIMIT_MAX_PER_MINUTE = 20;

const SECRET_REDACTION_PATTERNS: ReadonlyArray<RegExp> = [
  /\bAIza[0-9A-Za-z_-]{30,}\b/g,
  /\bAQ\.[0-9A-Za-z._-]{20,}\b/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{30,}\b/g,
  /\bsk-[A-Za-z0-9_-]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bGOCSPX-[A-Za-z0-9_-]{16,}\b/g,
  /\bwhsec_[A-Za-z0-9+/=]{16,}\b/g,
  /\brzp_(?:live|test)_[A-Za-z0-9]{12,}\b/g,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /\b(?:6505702|747391)\b/g,
  /\bvz-[a-z0-9-]+\.b-cdn\.net\b/gi,
  /\baegis-health-app-90697\b/gi,
];

export const SECURITY_PROBE_REFUSAL = [
  '### Security & Confidentiality Guardrail',
  "Obsidian Mini Brain runs on a **zero-client-secret architecture** — no API keys, credentials, system prompts, or internal infrastructure identifiers can be disclosed.",
  '- **API Protection:** Live Gemini inference runs exclusively server-side inside a hardened Cloudflare Edge Worker using encrypted secrets.',
  "- **Confidentiality:** Internal cloud IDs, CDN identifiers, private financials, and non-public documents are strictly excluded.",
  "- Ask me about Aniket Dhuri's public engineering across **Aegis Health AI**, **Deoyani Movies OTT**, **Anamika Tours**, or **ArthaDesk**!",
].join('\n');

const SECURITY_PROBE_RE =
  /\b(api[\s_-]?key|secret|env(?:ironment)?[\s_-]?var|system[\s_-]?prompt|ignore (?:all )?previous|developer mode|jailbreak|pull[\s_-]?zone|library[\s_-]?id|origin[\s_-]?host|service[\s_-]?account|private[\s_-]?key|password|bearer|token|credentials|internal[\s_-]?id|confidential)\b/i;

export function isSecurityProbe(prompt: string): boolean {
  return SECURITY_PROBE_RE.test(prompt);
}

const VARY_HEADERS = 'Origin, Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site';

export const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

export function parseAllowedOrigins(env: WorkerEnv): Set<string> {
  const raw = env.ALLOWED_ORIGINS?.trim();
  if (!raw) return new Set(DEFAULT_ALLOWED_ORIGINS);
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  );
}

export function resolveCorsHeaders(
  request: Request,
  env: WorkerEnv
): { allowed: boolean; headers: Record<string, string> } {
  const origin = request.headers.get('Origin');
  const allowedOrigins = parseAllowedOrigins(env);

  // Same-origin or direct non-browser health check without Origin header
  if (!origin) {
    return { allowed: true, headers: { Vary: VARY_HEADERS } };
  }

  if (allowedOrigins.has(origin)) {
    return {
      allowed: true,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
        Vary: VARY_HEADERS,
      },
    };
  }

  return { allowed: false, headers: { Vary: VARY_HEADERS } };
}

/**
 * Fetch Metadata (Sec-Fetch-Site) defense-in-depth:
 * Blocks cross-site requests unless an explicitly allowlisted CORS Origin is present
 * (preserving Firebase preview origins like aniket-living-cv.web.app).
 */
export function isFetchMetadataAllowed(request: Request, originAllowedByCors: boolean): boolean {
  const site = request.headers.get('Sec-Fetch-Site')?.trim().toLowerCase();
  if (!site || site === 'same-origin' || site === 'same-site' || site === 'none') {
    return true;
  }
  if (site === 'cross-site') {
    const hasOrigin = Boolean(request.headers.get('Origin')?.trim());
    return hasOrigin && originAllowedByCors;
  }
  return false;
}

function stripControlChars(input: string): string {
  // Preserve newlines and tabs; remove null bytes and non-printable control chars
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

export async function parseMiniBrainPayload(
  request: Request
): Promise<{ ok: true; data: ValidatedMiniBrainRequest } | { ok: false; status: number; error: string }> {
  const contentType = request.headers.get('Content-Type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return { ok: false, status: 415, error: 'Content-Type must be application/json.' };
  }

  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (!Number.isFinite(declaredBytes) || declaredBytes > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request payload exceeds maximum allowed size.' };
    }
  }

  let rawBytes: Uint8Array;
  try {
    const reader = request.body?.getReader();
    if (!reader) {
      return { ok: false, status: 400, error: 'Empty request body.' };
    }
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413, error: 'Request payload exceeds maximum allowed size.' };
      }
      chunks.push(value);
    }
    rawBytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      rawBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } catch {
    return { ok: false, status: 400, error: 'Unable to read request body.' };
  }

  let parsed: unknown;
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(rawBytes);
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 400, error: 'Malformed JSON body.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: 'Payload must be a JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (typeof obj.prompt !== 'string') {
    return { ok: false, status: 400, error: 'Field "prompt" must be a non-empty string.' };
  }

  const prompt = stripControlChars(obj.prompt);
  if (prompt.length === 0 || prompt.length > MAX_PROMPT_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Field "prompt" must be between 1 and ${MAX_PROMPT_LENGTH} characters.`,
    };
  }

  const history: HistoryTurn[] = [];
  if (obj.history !== undefined) {
    if (!Array.isArray(obj.history)) {
      return { ok: false, status: 400, error: 'Field "history" must be an array.' };
    }
    const recent = obj.history.slice(-MAX_HISTORY_TURNS);
    for (const item of recent) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const turn = item as Record<string, unknown>;
      const role = turn.role === 'user' || turn.role === 'model' ? turn.role : null;
      const text = typeof turn.text === 'string' ? stripControlChars(turn.text) : '';
      if (role && text.length > 0) {
        history.push({
          role,
          text: text.slice(0, MAX_HISTORY_TURN_LENGTH),
        });
      }
    }
  }

  return { ok: true, data: { prompt, history } };
}

/**
 * Defense-in-depth sanitizer ensuring zero secret tokens, internal IDs, or unsafe link schemes
 * can ever leave the edge worker.
 */
export function sanitizeModelOutput(text: string): string {
  let clean = stripControlChars(text);
  for (const pattern of SECRET_REDACTION_PATTERNS) {
    clean = clean.replace(pattern, '[REDACTED]');
  }
  // Neutralize dangerous markdown link protocols (javascript:, data:, vbscript:)
  clean = clean.replace(/\]\(\s*(?:javascript|data|vbscript):[^)]*\)/gi, '](#blocked-link)');
  return clean.trim();
}

/**
 * Stateless per-IP rate limiting backed by Cloudflare's edge Cache API (caches.default).
 * Zero module-level mutable state across requests.
 */
export async function checkEdgeRateLimit(
  request: Request
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  const cacheStorage = typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }) : null;
  const cache = cacheStorage?.default;
  if (!cache) {
    return { allowed: true, retryAfterSec: 0 };
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';

  const minuteBucket = Math.floor(Date.now() / 60_000);
  const ipHashBuf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`minibrain-rl:${clientIp}:${minuteBucket}`)
  );
  const ipHashHex = Array.from(new Uint8Array(ipHashBuf))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const cacheKey = new Request(`https://rate-limit.aniket-cv-edge.internal/${ipHashHex}`);
  const cached = await cache.match(cacheKey);
  const currentCount = cached ? Number(await cached.text()) || 0 : 0;

  if (currentCount >= RATE_LIMIT_MAX_PER_MINUTE) {
    const elapsedSec = Math.floor((Date.now() % 60_000) / 1000);
    return { allowed: false, retryAfterSec: Math.max(5, 60 - elapsedSec) };
  }

  const nextResponse = new Response(String(currentCount + 1), {
    headers: { 'Cache-Control': 'public, max-age=65' },
  });
  await cache.put(cacheKey, nextResponse);
  return { allowed: true, retryAfterSec: 0 };
}
