import { describe, it, expect, vi, afterEach } from 'vitest';
import { handleRequest } from '../index';
import { sanitizeModelOutput, type WorkerEnv } from '../security';

const BASE_ENV: WorkerEnv = {
  ALLOWED_ORIGINS: 'https://aniket.aegishealthai.co.in,http://localhost:3000',
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('aniket-cv-edge security & API contract', () => {
  it('returns healthy status without leaking secrets', async () => {
    const req = new Request('https://aniket.aegishealthai.co.in/api/health', {
      method: 'GET',
      headers: { Origin: 'https://aniket.aegishealthai.co.in' },
    });
    const res = await handleRequest(req, { ...BASE_ENV, GEMINI_API_KEY: 'test-secret-key' });
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.ok).toBe(true);
    expect(body.aiConfigured).toBe(true);
    expect(JSON.stringify(body)).not.toContain('test-secret-key');
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://aniket.aegishealthai.co.in');
  });

  it('rejects disallowed CORS origins with 403', async () => {
    const req = new Request('https://aniket.aegishealthai.co.in/api/minibrain', {
      method: 'POST',
      headers: {
        Origin: 'https://evil-attacker.example',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt: 'Hello' }),
    });
    const res = await handleRequest(req, BASE_ENV);
    expect(res.status).toBe(403);
  });

  it('rejects non-JSON content types and oversized prompts', async () => {
    const badType = new Request('https://aniket.aegishealthai.co.in/api/minibrain', {
      method: 'POST',
      headers: { Origin: 'https://aniket.aegishealthai.co.in', 'Content-Type': 'text/plain' },
      body: 'hello',
    });
    expect((await handleRequest(badType, BASE_ENV)).status).toBe(415);

    const tooLong = new Request('https://aniket.aegishealthai.co.in/api/minibrain', {
      method: 'POST',
      headers: { Origin: 'https://aniket.aegishealthai.co.in', 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'a'.repeat(900) }),
    });
    expect((await handleRequest(tooLong, BASE_ENV)).status).toBe(400);
  });

  it('returns grounded-fallback gracefully when GEMINI_API_KEY is not configured', async () => {
    const req = new Request('https://aniket.aegishealthai.co.in/api/minibrain', {
      method: 'POST',
      headers: { Origin: 'https://aniket.aegishealthai.co.in', 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Tell me about Aegis Health AI' }),
    });
    const res = await handleRequest(req, BASE_ENV);
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.ok).toBe(false);
    expect(body.mode).toBe('grounded-fallback');
  });

  it('forwards API key strictly in x-goog-api-key header (never query string) and sanitizes output', async () => {
    const syntheticSaKey = ['AQ', 'SyntheticUnitTestFixture0123456789abcd'].join('.');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: `Aniket built Aegis Health AI. Leaked test ${syntheticSaKey} and [bad](javascript:alert(1)) and Pull Zone 6505702.`,
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const req = new Request('https://aniket.aegishealthai.co.in/api/minibrain', {
      method: 'POST',
      headers: { Origin: 'https://aniket.aegishealthai.co.in', 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'What has Aniket built?' }),
    });

    const res = await handleRequest(req, { ...BASE_ENV, GEMINI_API_KEY: 'super-secret-rotated-key' });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; reply: string };
    expect(body.ok).toBe(true);
    expect(body.reply).not.toContain(syntheticSaKey);
    expect(body.reply).not.toContain('javascript:');
    expect(body.reply).not.toContain('6505702');
    expect(body.reply).toContain('[REDACTED]');

    // Verify fetch URL never had ?key= and header carried x-goog-api-key
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchSpy.mock.calls[0];
    expect(String(calledUrl)).not.toContain('key=');
    const headers = calledInit?.headers as Record<string, string>;
    expect(headers['x-goog-api-key']).toBe('super-secret-rotated-key');
  });

  it('redacts secret-shaped strings and internal identifiers in sanitizeModelOutput', () => {
    const syntheticGoogleKey = ['AIza', 'SySyntheticTestFixture0123456789abcdef'].join('');
    const sample = `Key ${syntheticGoogleKey} and vz-c7921f22-801.b-cdn.net and aegis-health-app-90697`;
    const clean = sanitizeModelOutput(sample);
    expect(clean).not.toContain(syntheticGoogleKey);
    expect(clean).not.toContain('b-cdn.net');
    expect(clean).not.toContain('aegis-health-app-90697');
  });
});
