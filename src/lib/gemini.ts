// Gemini API client with automatic key rotation on 429.
//
// Set VITE_GEMINI_API_KEY to a single key, or to a comma-separated list of keys
// for rotation. When a key gets rate-limited, we honor Gemini's retryDelay (or
// fall back to 60s) and switch to the next available key. State is per-tab.

const RAW = (import.meta.env.VITE_GEMINI_API_KEY ?? '') as string;
const KEYS = RAW.split(',').map((s) => s.trim()).filter(Boolean);

// key index -> earliest ms when it can be used again
const cooldownUntil = new Map<number, number>();

function pickKey(): { key: string; index: number } | null {
  const now = Date.now();
  for (let i = 0; i < KEYS.length; i++) {
    if ((cooldownUntil.get(i) ?? 0) <= now) return { key: KEYS[i], index: i };
  }
  return null;
}

function earliestRetrySeconds(): number {
  const now = Date.now();
  const all = Array.from(cooldownUntil.values());
  if (all.length === 0) return 0;
  return Math.max(1, Math.ceil((Math.min(...all) - now) / 1000));
}

function parseRetrySeconds(body: unknown): number {
  // Gemini 429 shape:
  // { error: { details: [{ "@type": "...RetryInfo", retryDelay: "27s" }] } }
  const details =
    (body as { error?: { details?: Array<{ retryDelay?: string }> } })?.error
      ?.details ?? [];
  for (const d of details) {
    if (typeof d?.retryDelay === 'string') {
      const m = /^(\d+)s$/.exec(d.retryDelay);
      if (m) return parseInt(m[1], 10);
    }
  }
  return 60; // sensible default for free-tier per-minute limit
}

function extractErrorMessage(body: unknown, status: number): string {
  const msg = (body as { error?: { message?: string } })?.error?.message;
  return msg ?? `Gemini returned ${status}.`;
}

export interface GeminiGroundingChunk {
  web?: { uri?: string; title?: string };
}

export interface GeminiCandidate {
  content?: { parts?: Array<{ text?: string }> };
  finishReason?: string;
  groundingMetadata?: {
    groundingChunks?: GeminiGroundingChunk[];
  };
}

export interface GeminiResponse {
  candidates?: GeminiCandidate[];
  error?: { message?: string; status?: string };
}

/**
 * POST to a Gemini API path, e.g. "models/gemini-2.5-flash:generateContent".
 * Rotates through configured keys on 429. Throws with a clear message when
 * all keys are exhausted or the API returns a non-retryable error.
 */
export async function geminiPost<T = GeminiResponse>(
  path: string,
  body: unknown,
): Promise<T> {
  if (KEYS.length === 0) {
    throw new Error(
      'Missing VITE_GEMINI_API_KEY. Add a key (or comma-separated keys) to .env and restart the dev server.',
    );
  }

  // One attempt per key — if a key 429s we move on immediately.
  for (let attempt = 0; attempt < KEYS.length; attempt++) {
    const picked = pickKey();
    if (!picked) {
      const secs = earliestRetrySeconds();
      throw new Error(
        `All ${KEYS.length} Gemini key(s) are rate-limited. Retry in ~${secs}s, or add more keys to .env.`,
      );
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/${path}?key=${encodeURIComponent(picked.key)}`;

    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (err) {
      if (err instanceof TypeError) {
        throw new Error("Couldn't reach the Gemini API. Check your network.");
      }
      throw err;
    }

    const json = (await res.json().catch(() => ({}))) as unknown;

    if (res.status === 429) {
      const wait = parseRetrySeconds(json);
      cooldownUntil.set(picked.index, Date.now() + wait * 1000);
      console.warn(
        `[gemini] key #${picked.index + 1} rate-limited (429), cooling ${wait}s — rotating`,
      );
      continue;
    }

    if (!res.ok) {
      // Non-rate-limit error — don't bother rotating, surface it
      throw new Error(extractErrorMessage(json, res.status));
    }

    return json as T;
  }

  // Shouldn't reach here unless every key 429'd in the loop above
  throw new Error(
    `All ${KEYS.length} Gemini key(s) rate-limited during this request. Retry shortly or add more keys.`,
  );
}
