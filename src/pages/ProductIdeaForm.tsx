import { useState } from 'react';
import { productIdeaApi } from '../api/productIdeaApi';
import type { ProductIdeaFormInput, ProductIdeaRiskResult } from '../types';
import { Sparkles } from 'lucide-react';

export default function ProductIdeaForm() {
  const [formInput, setFormInput] = useState<ProductIdeaFormInput>({
    sector: '',
    purpose: '',
    problemStatement: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ProductIdeaRiskResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormInput({ ...formInput, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const aiResult = await productIdeaApi.analyzeProductIdea(formInput);
      setResult(aiResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze idea.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-pulse-text mb-2">New Product Idea Analyzer</h1>
        <p className="text-pulse-muted">Input your product details to get an AI-driven risk assessment.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-pulse-card rounded-xl border border-pulse-border shadow-pulse-card p-6 mb-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="sector" className="block text-sm font-semibold text-pulse-text mb-1.5">
              Sector
            </label>
            <input
              type="text"
              id="sector"
              name="sector"
              value={formInput.sector}
              onChange={handleChange}
              className="w-full bg-white border border-pulse-border rounded-lg px-4 py-2.5 text-sm text-pulse-text placeholder:text-pulse-faint focus:outline-none focus:border-pulse-accent focus:ring-2 focus:ring-pulse-accent/20"
              placeholder="e.g., E-commerce, Healthcare, FinTech"
              required
            />
          </div>
          <div>
            <label htmlFor="purpose" className="block text-sm font-semibold text-pulse-text mb-1.5">
              Purpose / Value Proposition
            </label>
            <input
              type="text"
              id="purpose"
              name="purpose"
              value={formInput.purpose}
              onChange={handleChange}
              className="w-full bg-white border border-pulse-border rounded-lg px-4 py-2.5 text-sm text-pulse-text placeholder:text-pulse-faint focus:outline-none focus:border-pulse-accent focus:ring-2 focus:ring-pulse-accent/20"
              placeholder="e.g., Streamline customer onboarding, Reduce operational costs"
              required
            />
          </div>
          <div>
            <label htmlFor="problemStatement" className="block text-sm font-semibold text-pulse-text mb-1.5">
              Problem Statement
            </label>
            <textarea
              id="problemStatement"
              name="problemStatement"
              value={formInput.problemStatement}
              onChange={handleChange}
              rows={4}
              className="w-full bg-white border border-pulse-border rounded-lg px-4 py-2.5 text-sm text-pulse-text placeholder:text-pulse-faint focus:outline-none focus:border-pulse-accent focus:ring-2 focus:ring-pulse-accent/20 resize-y"
              placeholder="Describe the core problem your product aims to solve for its target users."
              required
            ></textarea>
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full bg-pulse-accent hover:bg-cyan-700 text-white font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-pulse-card"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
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

      {error && (
        <div className="bg-red-50 border border-red-200 text-pulse-danger rounded-xl p-4 mb-6 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-pulse-card rounded-xl border border-pulse-border shadow-pulse-card p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-pulse-text">
            <Sparkles size={20} className="text-pulse-accent" /> AI Analysis Results
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-pulse-subtle border border-pulse-border rounded-lg p-4">
              <p className="text-xs text-pulse-muted mb-1 font-medium uppercase tracking-wide">Product Risk Score</p>
              <p className={`text-3xl font-bold ${result.riskScore > 70 ? 'text-pulse-danger' : result.riskScore > 40 ? 'text-pulse-warning' : 'text-pulse-success'}`}>
                {result.riskScore} <span className="text-base text-pulse-muted font-normal">/ 100</span>
              </p>
            </div>
            <div className="bg-pulse-subtle border border-pulse-border rounded-lg p-4">
              <p className="text-xs text-pulse-muted mb-1 font-medium uppercase tracking-wide">Likelihood of Success</p>
              <p className={`text-3xl font-bold ${result.riskScore > 70 ? 'text-pulse-danger' : result.riskScore > 40 ? 'text-pulse-warning' : 'text-pulse-success'}`}>
                {result.riskScore > 70 ? 'Low' : result.riskScore > 40 ? 'Medium' : 'High'}
              </p>
            </div>
          </div>
          <div className="bg-pulse-subtle border border-pulse-border rounded-lg p-4">
            <p className="text-xs text-pulse-muted mb-1 font-medium uppercase tracking-wide">Improvement Summary</p>
            <p className="text-pulse-text text-sm leading-relaxed">{result.summary}</p>
          </div>
        </div>
      )}
    </div>
  );
}
