
import React, { useState, useCallback, useRef } from 'react';
import { analyzeImage } from '../../services/geminiService';
import Spinner from '../ui/Spinner';

const ImageAnalysis: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('What is in this image? Describe it in detail.');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageUrl(URL.createObjectURL(file));
      setAnalysis(null);
      setError(null);
    }
  };
  
  const handleAnalyze = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image.');
      return;
    }
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const result = await analyzeImage(prompt, imageFile);
      setAnalysis(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [prompt, imageFile]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-emerald-300">Image Analysis</h2>
      <p className="text-gray-400">Unlock insights from your images. Upload a photo and ask questions to understand its content, context, and details.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            ref={fileInputRef}
          />
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-64 bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg hover:border-emerald-500 transition-colors text-gray-400 flex items-center justify-center cursor-pointer"
          >
            {imageUrl ? <img src={imageUrl} alt="Upload preview" className="max-h-full max-w-full object-contain rounded-md" /> : 'Click to Upload Image'}
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask a question about the image..."
            className="w-full h-24 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all"
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !imageFile}
            className="w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            {loading && <Spinner />}
            {loading ? 'Analyzing...' : 'Analyze Image'}
          </button>
        </div>

        <div className="bg-gray-800/50 p-4 rounded-lg min-h-[300px]">
           <h3 className="text-xl font-semibold mb-3 text-gray-300">Analysis Result</h3>
          {loading && <div className="flex justify-center items-center h-full"><Spinner /></div>}
          {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
          {analysis && <div className="text-gray-300 whitespace-pre-wrap prose prose-invert max-w-none">{analysis}</div>}
        </div>
      </div>
    </div>
  );
};

export default ImageAnalysis;
