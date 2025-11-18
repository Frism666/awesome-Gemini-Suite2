
import React, { useState, useCallback } from 'react';
import { getQuickResponse } from '../../services/geminiService';
import Spinner from '../ui/Spinner';

const QuickResponse: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Summarize the concept of photosynthesis in three sentences.');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetQuickResponse = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await getQuickResponse(prompt);
      setResult(response);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [prompt]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-lime-300">Quick Response</h2>
      <p className="text-gray-400">Get lightning-fast answers for simple tasks. Powered by Gemini Flash Lite for maximum speed and efficiency.</p>
      
      <div className="flex items-center gap-4">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleGetQuickResponse()}
          placeholder="Enter your quick question..."
          className="flex-grow p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-lime-500 focus:outline-none transition-all"
        />
        <button
          onClick={handleGetQuickResponse}
          disabled={loading}
          className="px-6 py-3 bg-lime-600 text-white font-semibold rounded-lg hover:bg-lime-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        >
          Go
        </button>
      </div>

      {loading && <Spinner />}
      {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
      
      {result && (
        <div className="bg-gray-800/50 p-4 rounded-lg mt-6">
          <h3 className="text-xl font-semibold mb-3 text-gray-300">Response</h3>
          <p className="text-gray-300">{result}</p>
        </div>
      )}
    </div>
  );
};

export default QuickResponse;
