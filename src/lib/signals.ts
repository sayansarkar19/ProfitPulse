import { geminiPost, type GeminiResponse } from './gemini';
import type { Signal } from '../types';

const MODEL = 'gemini-2.5-flash';

const SYSTEM_PROMPT = `You are a market analyst for a consumer-goods margin-protection platform. You monitor commodity prices, tariffs, labor markets, and consumer sentiment.

You will receive a list of commodities. Use up-to-date Google Search to find recent (past 7 days) market signals that materially affect cost or demand for those commodities — price moves, supply disruptions, tariff or trade-policy changes, labor cost shifts, and consumer sentiment trends.

OUTPUT FORMAT — return ONLY a markdown JSON code block, no prose before or after:

\`\`\`json
[
  {
    "source": "Reuters",
    "sourceUrl": "https://www.reuters.com/markets/commodities/coffee-...",
    "type": "commodity",
    "message": "One-sentence summary in present tense, with the key number/fact",
    "impact": "high",
    "changePercent": 8.2,
    "commodity": "Coffee"
  }
]
\`\`\`

IMPORTANT — sourceUrl rules:
- Always include a "sourceUrl" field for every signal.
- It must be the EXACT URL of the article you used from your Google Search results — copy it verbatim.
- Must start with "https://" or "http://".
- Never invent a URL. If you genuinely don't have a real URL for a signal, omit that signal entirely.

Other field rules:
- "source": the publication name (Reuters, Bloomberg, Trading Economics, USITC, BLS, FT, etc.) — keep it short.
- "type": exactly one of "commodity" | "tariff" | "labor" | "sentiment"
- "message": one sentence, present tense, include the key number
- "impact": "high" (>5% price move or major policy shift) | "medium" (notable but not market-moving) | "low" (directional but minor)
- "changePercent": positive = bad for margin (cost up / demand down); negative = good for margin
- "commodity": which input commodity this signal relates to (verbatim, e.g. "Coffee")

Return 3 to 8 signals, ranked by impact. Each signal must be backed by a real, recent search result.`;

interface RawSignal {
  source?: string;
  sourceUrl?: string;
  type?: string;
  message?: string;
  impact?: string;
  changePercent?: number;
  commodity?: string;
}

export interface LiveSignal extends Signal {
  commodity: string;
}

function extractJsonArray(text: string): unknown {
  const fenced = /```(?:json)?\s*(\[[\s\S]*?\])\s*```/i.exec(text);
  if (fenced) return JSON.parse(fenced[1]);
  const bare = /\[[\s\S]*\]/.exec(text);
  if (bare) return JSON.parse(bare[0]);
  throw new Error('No JSON array found in Gemini response');
}

const VALID_TYPES = new Set(['commodity', 'tariff', 'labor', 'sentiment']);
const VALID_IMPACTS = new Set(['high', 'medium', 'low']);

function safeUrl(u: unknown): string | undefined {
  if (typeof u !== 'string' || u.length === 0) return undefined;
  try {
    const parsed = new URL(u);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return u;
  } catch {
    // not a valid URL
  }
  return undefined;
}

function makeSignalId(commodity: string, idx: number): string {
  const tag =
    commodity.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'GEN';
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  return `SIG-${tag}-${stamp}-${pad(idx + 1)}`;
}

function normalize(
  raw: RawSignal,
  idx: number,
  fallbackUrls: string[],
): LiveSignal | null {
  if (!raw.message) return null;
  const type = (raw.type ?? '').toLowerCase();
  const impact = (raw.impact ?? '').toLowerCase();
  const commodity = String(raw.commodity ?? '');
  const url = safeUrl(raw.sourceUrl) ?? fallbackUrls[idx] ?? fallbackUrls[0];
  return {
    id: makeSignalId(commodity, idx),
    source: String(raw.source ?? 'Unknown'),
    sourceUrl: url,
    type: (VALID_TYPES.has(type) ? type : 'commodity') as Signal['type'],
    message: String(raw.message),
    impact: (VALID_IMPACTS.has(impact) ? impact : 'medium') as Signal['impact'],
    timestamp: 'just now',
    changePercent: Number.isFinite(Number(raw.changePercent))
      ? Number(raw.changePercent)
      : 0,
    commodity,
  };
}

export async function fetchLiveSignals(commodities: string[]): Promise<LiveSignal[]> {
  if (commodities.length === 0) return [];

  const userPrompt = `Find recent market signals affecting these commodities:\n${commodities.map((c) => `- ${c}`).join('\n')}`;

  let response: GeminiResponse;
  try {
    response = await geminiPost<GeminiResponse>(`models/${MODEL}:generateContent`, {
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      tools: [{ googleSearch: {} }],
      generationConfig: {
        temperature: 0.3,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/google_?search|grounding|permission_denied/i.test(msg)) {
      throw new Error(
        "Gemini's Google Search grounding isn't available on this account. Upgrade to paid tier, or swap to a dedicated news API.",
      );
    }
    throw err;
  }

  const candidate = response.candidates?.[0];
  const text = candidate?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response for signal refresh.');

  // Pull URLs from the grounding metadata — these are the actual links Gemini
  // used to ground its answer. Order roughly tracks the response, so we can
  // use them as positional fallbacks for signals whose JSON omitted sourceUrl.
  const fallbackUrls: string[] = (candidate?.groundingMetadata?.groundingChunks ?? [])
    .map((c) => c.web?.uri)
    .filter((u): u is string => safeUrl(u) !== undefined);

  let raw: unknown;
  try {
    raw = extractJsonArray(text);
  } catch (err) {
    throw new Error(
      `Could not parse signals from Gemini response: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  if (!Array.isArray(raw)) {
    throw new Error('Gemini did not return a JSON array of signals.');
  }

  const signals = raw
    .map((item, idx) => normalize(item as RawSignal, idx, fallbackUrls))
    .filter((s): s is LiveSignal => s !== null);

  // Visibility — useful while debugging URL plumbing.
  const withUrl = signals.filter((s) => s.sourceUrl).length;
  console.info(
    `[signals] ${signals.length} signals · ${withUrl} with URL · ${fallbackUrls.length} grounding chunks available`,
  );

  return signals;
}
