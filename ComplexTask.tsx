
import React, { useState, useCallback } from 'react';
import { performComplexTask } from '../../services/geminiService';
import Spinner from '../ui/Spinner';

const ComplexTask: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Develop a comprehensive business plan for a new eco-friendly subscription box service. Include market analysis, target audience, product sourcing strategy, marketing plan, and 3-year financial projections.');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleProcess = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt for the complex task.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await performComplexTask(prompt);
      setResult(response);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [prompt]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-amber-300">Complex Reasoning</h2>
      <p className="text-gray-400">Tackle your most challenging problems with Gemini 2.5 Pro's advanced thinking capabilities. Ideal for in-depth analysis, strategic planning, and creative ideation.</p>
      
      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your complex task..."
          className="w-full h-48 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none transition-all"
        />
        <button
          onClick={handleProcess}
          disabled={loading}
          className="w-full sm:w-auto px-6 py-3 bg-amber-600 text-white font-semibold rounded-lg hover:bg-amber-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {loading && <Spinner />}
          {loading ? 'Thinking...' : 'Process Task'}
        </button>
      </div>

      {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
      
      {result && (
        <div className="bg-gray-800/50 p-4 rounded-lg mt-6">
          <h3 className="text-xl font-semibold mb-3 text-gray-300">Result</h3>
          <div className="text-gray-300 whitespace-pre-wrap prose prose-invert max-w-none">{result}</div>
        </div>
      )}
    </div>
  );
};

export default ComplexTask;
