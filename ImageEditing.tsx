import React, { useState, useCallback, useRef } from 'react';
import { editImage } from '../../services/geminiService';
import Spinner from '../ui/Spinner';
import type { AspectRatio } from '../../types';

const aspectRatios: (AspectRatio | 'Original')[] = ["Original", "1:1", "16:9", "9:16", "4:3", "3:4"];

const cropImage = (file: File, targetAspectRatio: AspectRatio): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      if (!event.target?.result) {
        return reject(new Error("Couldn't read file."));
      }
      const img = new Image();
      img.src = event.target.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }

        const originalWidth = img.width;
        const originalHeight = img.height;
        const originalAspectRatio = originalWidth / originalHeight;

        const [arWidth, arHeight] = targetAspectRatio.split(':').map(Number);
        const numericTargetAspectRatio = arWidth / arHeight;

        let cropWidth = originalWidth;
        let cropHeight = originalHeight;

        if (numericTargetAspectRatio > originalAspectRatio) {
          // Target is wider than original, so crop height
          cropHeight = originalWidth / numericTargetAspectRatio;
        } else {
          // Target is taller than original, so crop width
          cropWidth = originalHeight * numericTargetAspectRatio;
        }
        
        const x = (originalWidth - cropWidth) / 2;
        const y = (originalHeight - cropHeight) / 2;

        canvas.width = cropWidth;
        canvas.height = cropHeight;
        
        ctx.drawImage(img, x, y, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);

        canvas.toBlob((blob) => {
          if (blob) {
            const croppedFile = new File([blob], file.name, { type: file.type, lastModified: Date.now() });
            resolve(croppedFile);
          } else {
            reject(new Error('Canvas to Blob conversion failed'));
          }
        }, file.type);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};


const ImageEditing: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Add a retro, vintage film filter to the image.');
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio | 'Original'>('Original');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setEditedImageUrl(null);
      setError(null);
    }
  };

  const handleEdit = useCallback(async () => {
    if (!prompt) {
      setError('Please enter an editing prompt.');
      return;
    }
    if (!imageFile) {
      setError('Please upload an image.');
      return;
    }
    setLoading(true);
    setError(null);
    setEditedImageUrl(null);
    try {
      let imageToSend = imageFile;
      if (aspectRatio !== 'Original') {
        imageToSend = await cropImage(imageFile, aspectRatio);
      }
      const imageUrl = await editImage(prompt, imageToSend, negativePrompt);
      setEditedImageUrl(imageUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [prompt, imageFile, aspectRatio, negativePrompt]);
  
  const handleDownload = useCallback(() => {
    if (!editedImageUrl || !imageFile) return;
    const link = document.createElement('a');
    link.href = editedImageUrl;
    
    const originalName = imageFile.name.split('.').slice(0, -1).join('.') || 'image';
    const mimeTypeMatch = editedImageUrl.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
    const extension = mimeTypeMatch ? mimeTypeMatch[1].split('/')[1] : 'png';
    
    link.download = `${originalName}-edited.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [editedImageUrl, imageFile]);

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-cyan-300">Nano Banana Image Editor</h2>
      <p className="text-gray-400">Upload an image and use natural language to make edits. Remove objects, change colors, apply filters, and more.</p>
      
      <div className="space-y-4">
         <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          ref={fileInputRef}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-full p-4 bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg hover:border-cyan-500 transition-colors text-gray-400"
        >
          {originalImageUrl ? 'Change Image' : 'Click to Upload Image'}
        </button>

        <div>
          <label className="block mb-2 text-sm font-medium text-gray-300">Aspect Ratio</label>
          <div className="flex flex-wrap gap-2">
              {aspectRatios.map((ar) => (
              <button
                  key={ar}
                  onClick={() => setAspectRatio(ar)}
                  className={`px-4 py-2 text-sm rounded-full transition-colors ${
                  aspectRatio === ar ? 'bg-cyan-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
              >
                  {ar}
              </button>
              ))}
          </div>
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your editing prompt..."
          className="w-full h-24 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none transition-all"
        />
         <textarea
          value={negativePrompt}
          onChange={(e) => setNegativePrompt(e.target.value)}
          placeholder="Negative prompt (e.g., no blur, do not change the background)..."
          className="w-full h-16 p-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:outline-none transition-all text-sm"
        />
        
        <button
          onClick={handleEdit}
          disabled={loading || !imageFile}
          className="w-full sm:w-auto px-6 py-3 bg-cyan-600 text-white font-semibold rounded-lg hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {loading && <Spinner />}
          {loading ? 'Editing...' : 'Apply Edit'}
        </button>
      </div>

      {error && <p className="text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {originalImageUrl && (
          <div>
            <h3 className="text-xl font-semibold mb-3">Original</h3>
            <img src={originalImageUrl} alt="Original" className="rounded-lg shadow-lg w-full" />
          </div>
        )}
        {editedImageUrl && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-semibold">Edited</h3>
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-gray-700 text-gray-200 font-semibold rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2 text-sm"
              >
                <span className="material-icons-outlined text-base">download</span>
                Download
              </button>
            </div>
            <img src={editedImageUrl} alt="Edited" className="rounded-lg shadow-lg w-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageEditing;