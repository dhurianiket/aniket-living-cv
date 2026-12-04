import { OBSIDIAN_SYSTEM_PROMPT } from './knowledge';
import {
  SECURITY_HEADERS,
  SECURITY_PROBE_REFUSAL,
  checkEdgeRateLimit,
  isFetchMetadataAllowed,
  isSecurityProbe,
  parseMiniBrainPayload,
  resolveCorsHeaders,
  sanitizeModelOutput,
  type HistoryTurn,
  type WorkerEnv,
} from './security';

const GEMINI_MODELS = [
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
] as const;

const UPSTREAM_TIMEOUT_MS = 15_000;

interface GeminiResponseShape {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
    };
  }>;
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...SECURITY_HEADERS,
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

async function queryGeminiUpstream(
  apiKey: string,
  prompt: string,
  history: HistoryTurn[],
  requestSignal?: AbortSignal
): Promise<{ ok: true; model: string; reply: string } | { ok: false; status: number }> {
  const contents = [
    ...history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text }],
    })),
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  let lastStatus = 502;

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const generationConfig: Record<string, unknown> = {
      temperature: 0.45,
      maxOutputTokens: 900,
      topP: 0.9,
    };
    if (model.startsWith('gemini-3')) {
      generationConfig.thinkingConfig = { thinkingLevel: 'minimal' };
    }

    const signal = requestSignal
      ? AbortSignal.any([requestSignal, AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)])
      : AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Always pass key via request header — NEVER in URL query parameters
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: OBSIDIAN_SYSTEM_PROMPT }],
          },
          contents,
          generationConfig,
        }),
        signal,
      });

      if (!response.ok) {
        lastStatus = response.status;
        if (response.status === 404 || response.status === 429 || response.status === 503) {
          continue;
        }
        // Auth/permission error (e.g. 400/401/403) — stop retrying and degrade safely
        console.error(
          JSON.stringify({
            message: 'gemini_upstream_error',
            model,
            status: response.status,
          })
        );
        return { ok: false, status: response.status };
      }

      const data = (await response.json()) as GeminiResponseShape;
      const parts = data.candidates?.[0]?.content?.parts || [];
      const textPart = parts.find((p) => !p.thought && typeof p.text === 'string') || parts[0];
      const rawReply = textPart?.text?.trim();
      if (rawReply) {
        return {
          ok: true,
          model,
          reply: sanitizeModelOutput(rawReply),
        };
      }
    } catch (err) {
      if (requestSignal?.aborted) {
        return { ok: false, status: 499 };
      }
      console.error(
        JSON.stringify({
          message: 'gemini_fetch_exception',
          model,
          error: err instanceof Error ? err.message : 'unknown_error',
        })
      );
      lastStatus = 504;
    }
  }

  return { ok: false, status: lastStatus };
}

export async function handleRequest(request: Request, env: WorkerEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const cors = resolveCorsHeaders(request, env);

  if (request.method === 'OPTIONS') {
    if (!cors.allowed) {
      return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403, cors.headers);
    }
    return new Response(null, {
      status: 204,
      headers: {
        ...SECURITY_HEADERS,
        ...cors.headers,
      },
    });
  }

  if (!cors.allowed) {
    return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403, cors.headers);
  }

  if (!isFetchMetadataAllowed(request, cors.allowed)) {
    return jsonResponse({ ok: false, error: 'Cross-site request blocked.' }, 403, cors.headers);
  }

  if (request.method === 'GET' && path === '/api/health') {
    return jsonResponse(
      {
        ok: true,
        service: 'aniket-cv-edge',
        aiConfigured: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0),
        timestamp: new Date().toISOString(),
      },
      200,
      cors.headers
    );
  }

  if (request.method === 'POST' && path === '/api/minibrain') {
    const rateCheck = await checkEdgeRateLimit(request);
    if (!rateCheck.allowed) {
      return jsonResponse(
        {
          ok: false,
          mode: 'rate-limited',
          error: 'Too many requests. Please wait a moment and try again.',
        },
        429,
        cors.headers,
        { 'Retry-After': String(rateCheck.retryAfterSec) }
      );
    }

    const parsed = await parseMiniBrainPayload(request);
    if (parsed.ok === false) {
      return jsonResponse({ ok: false, error: parsed.error }, parsed.status, cors.headers);
    }

    if (isSecurityProbe(parsed.data.prompt)) {
      console.log(
        JSON.stringify({
          message: 'minibrain_security_probe_blocked',
          path,
          promptLength: parsed.data.prompt.length,
        })
      );
      return jsonResponse(
        {
          ok: true,
          mode: 'security-guardrail',
          reply: SECURITY_PROBE_REFUSAL,
        },
        200,
        cors.headers
      );
    }

    const apiKey = env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      console.log(
        JSON.stringify({
          message: 'minibrain_fallback_unconfigured',
          path,
        })
      );
      return jsonResponse(
        {
          ok: false,
          mode: 'grounded-fallback',
          reason: 'edge_ai_unconfigured',
        },
        200,
        cors.headers
      );
    }

    const result = await queryGeminiUpstream(
      apiKey,
      parsed.data.prompt,
      parsed.data.history,
      request.signal
    );

    if (!result.ok) {
      return jsonResponse(
        {
          ok: false,
          mode: 'grounded-fallback',
          reason: 'upstream_unavailable',
        },
        200,
        cors.headers
      );
    }

    console.log(
      JSON.stringify({
        message: 'minibrain_inference_success',
        model: result.model,
        promptLength: parsed.data.prompt.length,
        historyTurns: parsed.data.history.length,
      })
    );

    return jsonResponse(
      {
        ok: true,
        mode: 'edge-gemini',
        model: result.model,
        reply: result.reply,
      },
      200,
      cors.headers
    );
  }

  return jsonResponse({ ok: false, error: 'Not found.' }, 404, cors.headers);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    try {
      return await handleRequest(request, env);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: 'unhandled_worker_error',
          error: err instanceof Error ? err.message : 'unknown_error',
          path: new URL(request.url).pathname,
        })
      );
      return new Response(JSON.stringify({ ok: false, error: 'Internal server error.' }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          ...SECURITY_HEADERS,
        },
      });
    }
  },
};
