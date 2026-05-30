import type { ProductIdeaFormInput, ProductIdeaRiskResult } from '../types';
import { geminiPost, type GeminiResponse } from '../lib/gemini';

const MODEL = 'gemini-2.5-flash';

const SYSTEM_PROMPT = `You are a senior product strategist at a consumer goods company, evaluating new product ideas for the ProfitPulse margin-intelligence platform.

For each idea, return a calibrated risk score (0-100, higher = riskier) and a brief analyst-style summary.

Scoring guidance:
- 0-30: clear problem, defensible position, manageable execution
- 31-60: viable but with material gaps (unclear differentiation, crowded market, execution complexity)
- 61-100: severe risks (vague problem, saturated category, regulatory/cost exposure, weak value prop)

Summary format: 2-4 sentences, direct, no preamble, no bullets. Call out the top 1-2 risk drivers, then give one concrete suggestion.

A vague or under-specified problem statement is itself a risk signal.`;

export const productIdeaApi = {
  analyzeProductIdea: async (
    input: ProductIdeaFormInput,
  ): Promise<ProductIdeaRiskResult> => {
    const userPrompt = `Evaluate this product idea:

Sector: ${input.sector}
Purpose / Value Proposition: ${input.purpose}
Problem Statement: ${input.problemStatement}`;

    const response = await geminiPost<GeminiResponse>(
      `models/${MODEL}:generateContent`,
      {
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              riskScore: {
                type: 'INTEGER',
                description:
                  'Risk score 0-100. Higher = riskier. Anchor to the scoring guidance.',
              },
              summary: {
                type: 'STRING',
                description:
                  '2-4 sentences. Top 1-2 risk drivers + one concrete suggestion.',
              },
            },
            required: ['riskScore', 'summary'],
          },
        },
      },
    );

    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('Gemini returned an empty response. Try again.');
    }

    let parsed: { riskScore: number; summary: string };
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('Gemini returned malformed JSON. Try again.');
    }

    const score = Math.max(0, Math.min(100, Math.round(parsed.riskScore)));
    return { riskScore: score, summary: parsed.summary };
  },
};
