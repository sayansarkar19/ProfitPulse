import type { ProductIdeaFormInput, ProductIdeaRiskResult } from '../types';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const productIdeaApi = {
  analyzeProductIdea: async (input: ProductIdeaFormInput): Promise<ProductIdeaRiskResult> => {
    await delay(1500); // Simulate network delay

    // Simple mock logic for AI analysis
    const score = Math.floor(Math.random() * 100);
    let summary = `Initial assessment for "${input.sector}" product.`;

    if (score > 70) {
      summary += ` The idea has a high likelihood of success. Focus on market differentiation and execution.`;
    } else if (score > 40) {
      summary += ` This idea has moderate potential. Consider refining the problem statement and competitive landscape.`;
    } else {
      summary += ` There are significant risks. Re-evaluate the core purpose and target audience.`;
    }

    // Add more detailed mock feedback based on inputs
    if (input.problemStatement.length < 50) {
      summary += ` A more detailed problem statement could help clarify the value proposition.`;
    }
    if (input.purpose.toLowerCase().includes('cost reduction')) {
      summary += ` Emphasize the unique benefits beyond just cost savings.`;
    }

    return {
      riskScore: score,
      summary: summary,
    };
  },
};