import React, { useEffect, useMemo, useState } from 'react';
import { CloseIcon } from '../constants';
import type { EditedContent, ImageFile } from '../types';

interface ComparisonModalProps {
  mainResult: EditedContent;
  mainResultIndex: number;
  allResults: EditedContent[];
  originalImages: ImageFile[];
  onClose: () => void;
}

interface ComparisonSource {
  value: string;
  label: string;
  url: string;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ 
  mainResult, 
  mainResultIndex, 
  allResults, 
  originalImages, 
  onClose 
}) => {

  const comparisonSources = useMemo<ComparisonSource[]>(() => {
    const sources: ComparisonSource[] = [];
    originalImages.forEach((img, i) => {
      if (img.previewUrl) {
        sources.push({
          value: `original-${i}`,
          label: `Original Image ${i + 1}`,
          url: img.previewUrl
        });
      }
    });
    allResults.forEach((res, i) => {
      if (i !== mainResultIndex && res.imageUrl) {
        sources.push({
          value: `result-${i}`,
          label: `Result ${i + 1}`,
          url: res.imageUrl
        });
      }
    });
    return sources;
  }, [allResults, mainResultIndex, originalImages]);

  const [leftImage, setLeftImage] = useState<ComparisonSource>(comparisonSources[0]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedSource = comparisonSources.find(s => s.value === e.target.value);
    if (selectedSource) {
      setLeftImage(selectedSource);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-90 flex flex-col justify-center items-center z-50 p-4 animate-fade-in-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
        <div 
            className="w-full max-w-7xl flex items-center justify-between p-2 mb-4 animate-zoom-in-content"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex items-center space-x-4">
                <label htmlFor="comparison-select" className="text-white font-semibold">Compare with:</label>
                <select
                    id="comparison-select"
                    value={leftImage.value}
                    onChange={handleSelectChange}
                    className="bg-gray-800 border border-gray-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                >
                    {comparisonSources.map(source => (
                        <option key={source.value} value={source.value}>{source.label}</option>
                    ))}
                </select>
            </div>
            <button
                onClick={onClose}
                className="p-2 text-white bg-gray-800 rounded-full hover:bg-gray-700 transition-colors"
                aria-label="Close comparison view"
            >
                {/* FIX: The CloseIcon constant is a JSX element, not a React component, and should be rendered directly. */}
                {CloseIcon}
            </button>
        </div>
        <div 
            className="w-full max-w-7xl flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 animate-zoom-in-content"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="flex flex-col items-center bg-gray-900/50 p-3 rounded-lg">
                <h3 className="text-lg font-bold text-cyan-400 mb-2">{leftImage.label}</h3>
                <div className="w-full h-full flex items-center justify-center">
                    <img src={leftImage.url} alt={leftImage.label} className="max-w-full max-h-[75vh] object-contain rounded-md"/>
                </div>
            </div>
            <div className="flex flex-col items-center bg-gray-900/50 p-3 rounded-lg">
                <h3 className="text-lg font-bold text-purple-400 mb-2">{`Result ${mainResultIndex + 1}`}</h3>
                <div className="w-full h-full flex items-center justify-center">
                    <img src={mainResult.imageUrl!} alt={`Result ${mainResultIndex + 1}`} className="max-w-full max-h-[75vh] object-contain rounded-md"/>
                </div>
            </div>
        </div>
    </div>
  );
};

export default ComparisonModal;
