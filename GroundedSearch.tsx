
import React, { useState, useCallback } from 'react';
import { searchWithGrounding } from '../../services/geminiService';
import type { GroundingMetadata, GroundingChunk } from '../../types';
import Spinner from '../ui/Spinner';

const GroundedSearch: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Who won the most recent F1 Grand Prix and what were the key moments?');
  const [result, setResult] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<GroundingMetadata | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a search query.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    setMetadata(null);
    try {
      const response = await searchWithGrounding(prompt);
      setResult(response.text);
      if (response.candidates && response.candidates[0].groundingMetadata) {
        setMetadata(response.candidates[0].groundingMetadata as GroundingMetadata);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [prompt]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-blue-300">Grounded Search</h2>
      <p className="text-gray-400">Get up-to-date, factual answers powered by Google Search. Ask about recent events, news, or any topic that requires current information.</p>
      
      <div className="flex items-center gap-4">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleSearch()}
          placeholder="Enter your search query..."
          className="flex-grow p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        >
          Search
        </button>
      </div>

      {loading && <Spinner />}
      {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
      
      {result && (
        <div className="bg-gray-800/50 p-4 rounded-lg">
          <h3 className="text-xl font-semibold mb-3 text-gray-300">Answer</h3>
          <div className="text-gray-300 whitespace-pre-wrap prose prose-invert max-w-none">{result}</div>
        </div>
      )}
      
      {metadata && metadata.groundingChunks.length > 0 && (
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-2">Sources:</h3>
          <ul className="list-disc list-inside space-y-1">
            {metadata.groundingChunks.map((chunk: GroundingChunk, index: number) =>
              chunk.web ? (
                <li key={index}>
                  <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                    {chunk.web.title}
                  </a>
                </li>
              ) : null
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GroundedSearch;
