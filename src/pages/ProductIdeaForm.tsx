import { useState } from 'react';
import { productIdeaApi } from '../api/productIdeaApi';
import type { ProductIdeaFormInput, ProductIdeaRiskResult } from '../types';
import { Sparkles, Send } from 'lucide-react';

export default function ProductIdeaForm() {
  const [formInput, setFormInput] = useState<ProductIdeaFormInput>({
    sector: '',
    purpose: '',
    problemStatement: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProductIdeaRiskResult | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormInput({ ...formInput, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null); // Clear previous results
    try {
      const aiResult = await productIdeaApi.analyzeProductIdea(formInput);
      setResult(aiResult);
    } catch (error) {
      console.error('Error analyzing product idea:', error);
      // Handle error display to user
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">New Product Idea Analyzer</h1>
        <p className="text-gray-400">Input your product details to get an AI-driven risk assessment.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-pulse-card rounded-xl border border-gray-800 p-6 mb-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="sector" className="block text-sm font-medium text-gray-300 mb-1">
              Sector
            </label>
            <input
              type="text"
              id="sector"
              name="sector"
              value={formInput.sector}
              onChange={handleChange}
              className="w-full bg-pulse-bg border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-pulse-accent"
              placeholder="e.g., E-commerce, Healthcare, FinTech"
              required
            />
          </div>
          <div>
            <label htmlFor="purpose" className="block text-sm font-medium text-gray-300 mb-1">
              Purpose / Value Proposition
            </label>
            <input
              type="text"
              id="purpose"
              name="purpose"
              value={formInput.purpose}
              onChange={handleChange}
              className="w-full bg-pulse-bg border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-pulse-accent"
              placeholder="e.g., Streamline customer onboarding, Reduce operational costs"
              required
            />
          </div>
          <div>
            <label htmlFor="problemStatement" className="block text-sm font-medium text-gray-300 mb-1">
              Problem Statement
            </label>
            <textarea
              id="problemStatement"
              name="problemStatement"
              value={formInput.problemStatement}
              onChange={handleChange}
              rows={4}
              className="w-full bg-pulse-bg border border-gray-800 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-pulse-accent resize-y"
              placeholder="Describe the core problem your product aims to solve for its target users."
              required
            ></textarea>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full bg-pulse-accent hover:bg-pulse-accent/90 text-pulse-bg font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-pulse-bg border-t-transparent rounded-full animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Get AI Risk Score
            </>
          )}
        </button>
      </form>

      {result && (
        <div className="bg-pulse-card rounded-xl border border-gray-800 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Sparkles size={20} className="text-pulse-accent" /> AI Analysis Results
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-pulse-bg border border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-1">Product Risk Score</p>
              <p className={`text-3xl font-bold ${result.riskScore > 70 ? 'text-pulse-danger' : result.riskScore > 40 ? 'text-pulse-warning' : 'text-pulse-success'}`}>
                {result.riskScore} / 100
              </p>
            </div>
            <div className="bg-pulse-bg border border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-400 mb-1">Likelihood of Success</p>
              <p className={`text-3xl font-bold ${result.riskScore > 70 ? 'text-pulse-success' : result.riskScore > 40 ? 'text-pulse-warning' : 'text-pulse-danger'}`}>
                {result.riskScore > 70 ? 'High' : result.riskScore > 40 ? 'Medium' : 'Low'}
              </p>
            </div>
          </div>
          <div className="bg-pulse-bg border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-1">Improvement Summary</p>
            <p className="text-gray-300 text-sm">{result.summary}</p>
          </div>
        </div>
      )}
    </div>
  );
}