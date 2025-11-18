
import React, { useState, useRef, useCallback } from 'react';

interface ImageMetadata {
  name: string;
  type: string;
  size: string;
  lastModified: string;
  dimensions: string;
}

const MetadataInfo: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<ImageMetadata | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImageUrl(url);

      const img = new Image();
      img.onload = () => {
        setMetadata({
          name: file.name,
          type: file.type,
          size: `${(file.size / 1024).toFixed(2)} KB`,
          lastModified: new Date(file.lastModified).toLocaleString(),
          dimensions: `${img.width} x ${img.height}`,
        });
        URL.revokeObjectURL(url); // Clean up object URL after getting dimensions
      };
      img.src = url;
    }
  }, []);

  const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-700">
      <dt className="text-sm font-medium text-gray-400">{label}</dt>
      <dd className="text-sm text-gray-200 font-mono">{value}</dd>
    </div>
  );

  return (
    <div className="p-6 md:p-8 space-y-6">
      <h2 className="text-3xl font-bold text-teal-300">Image Metadata</h2>
      <p className="text-gray-400">Upload an image to inspect its metadata, such as dimensions, file size, and type.</p>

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
            className="w-full h-64 bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg hover:border-teal-500 transition-colors text-gray-400 flex items-center justify-center cursor-pointer"
          >
            {imageUrl ? <img src={imageUrl} alt="Upload preview" className="max-h-full max-w-full object-contain rounded-md" /> : 'Click to Upload Image'}
          </div>
        </div>

        <div className="bg-gray-800/50 p-4 rounded-lg min-h-[300px]">
           <h3 className="text-xl font-semibold mb-3 text-gray-300">File Information</h3>
          {metadata ? (
            <dl>
              <InfoRow label="File Name" value={metadata.name} />
              <InfoRow label="Dimensions" value={metadata.dimensions} />
              <InfoRow label="File Size" value={metadata.size} />
              <InfoRow label="MIME Type" value={metadata.type} />
              <InfoRow label="Last Modified" value={metadata.lastModified} />
            </dl>
          ) : (
             <div className="flex items-center justify-center h-full text-gray-500">
                <p>Upload an image to see its metadata.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MetadataInfo;
