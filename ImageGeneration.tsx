import React, { useState, useCallback } from 'react';
import { generateImage } from '../../services/geminiService';
import type { AspectRatio } from '../../types';
import Spinner from '../ui/Spinner';

const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];
const imageCounts = [1, 2, 3, 4];

const ImageGeneration: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('A photorealistic image of a futuristic city on Mars, with sleek architecture and flying vehicles, at sunset.');
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [numberOfImages, setNumberOfImages] = useState<number>(1);
  const [generationResult, setGenerationResult] = useState<{ images: { imageUrl: string; metadata: any }[]; prompt: string } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt.');
      return;
    }
    setLoading(true);
    setError(null);
    setGenerationResult(null);
    try {
      const results = await generateImage(prompt, aspectRatio, numberOfImages, negativePrompt);
      setGenerationResult({ images: results, prompt });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [prompt, aspectRatio, numberOfImages, negativePrompt]);

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `gemini-generated-image-${index + 1}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-purple-300">Image Generation</h2>
      <p className="text-gray-400">Create stunning visuals from text descriptions using Imagen 4. Describe what you want to see, and let the AI bring it to life.</p>
      
      <div className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your image prompt..."
          className="w-full h-24 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none transition-all"
        />
        <textarea
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          placeholder="Negative prompt (e.g., no text, no humans, blurry)..."
          className="w-full h-16 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500/50 focus:outline-none transition-all text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block mb-2 text-sm font-medium text-gray-300">Aspect Ratio</label>
                <div className="flex flex-wrap gap-2">
                    {aspectRatios.map((ar) => (
                    <button
                        key={ar}
                        onClick={() => setAspectRatio(ar)}
                        className={`px-4 py-2 text-sm rounded-full transition-colors ${
                        aspectRatio === ar ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        }`}
                    >
                        {ar}
                    </button>
                    ))}
                </div>
            </div>
            <div>
                <label className="block mb-2 text-sm font-medium text-gray-300">Number of Images</label>
                <div className="flex flex-wrap gap-2">
                    {imageCounts.map((num) => (
                    <button
                        key={num}
                        onClick={() => setNumberOfImages(num)}
                        className={`flex justify-center items-center h-10 w-10 text-sm rounded-full transition-colors ${
                        numberOfImages === num ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        }`}
                    >
                        {num}
                    </button>
                    ))}
                </div>
            </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full sm:w-auto px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {loading && <Spinner />}
          {loading ? 'Generating...' : 'Generate Image'}
        </button>
      </div>

      {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}

      {generationResult && (
        <div className="mt-6 space-y-4">
          <div>
              <h3 className="text-xl font-semibold text-gray-300">Results for:</h3>
              <p className="text-gray-400 italic">"{generationResult.prompt}"</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {generationResult.images.map((result, index) => (
                  <div key={index} className="bg-gray-800 rounded-lg overflow-hidden relative shadow-lg">
                      <img src={result.imageUrl} alt={`Generated image ${index + 1}`} className="w-full h-full object-cover" />
                       <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex justify-between items-center">
                          <p className="text-white text-xs font-mono"><span className="font-semibold">Seed:</span> {result.metadata.seed}</p>
                          <button
                              onClick={() => handleDownload(result.imageUrl, index)}
                              className="p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors flex items-center"
                              aria-label="Download image"
                          >
                              <span className="material-icons-outlined text-base">download</span>
                          </button>
                      </div>
                  </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGeneration;