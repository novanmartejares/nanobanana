
import React, { useCallback, useRef } from 'react';
import type { ImageFile } from '../types';
import { UploadIcon } from '../constants';

interface ImageUploadSlotProps {
  image: ImageFile;
  onFileChange: (id: number, file: File | null) => void;
  label: string;
}

const ImageUploadSlot: React.FC<ImageUploadSlotProps> = ({ image, onFileChange, label }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    onFileChange(image.id, file);
    // Reset the input value to allow re-uploading the same file
    if (inputRef.current) {
        inputRef.current.value = '';
    }
  };

  const handleRemoveImage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onFileChange(image.id, null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0] || null;
    if (file && file.type.startsWith('image/')) {
        onFileChange(image.id, file);
    }
  }, [image.id, onFileChange]);

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      e.stopPropagation();
  };

  return (
    <div className="w-full sm:w-1/2 p-2">
      <p className="text-sm font-medium text-gray-400 mb-2">{label}</p>
      <input
        type="file"
        id={`file-upload-${image.id}`}
        ref={inputRef}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileSelect}
      />
      <label
        htmlFor={`file-upload-${image.id}`}
        className="relative flex justify-center items-center w-full h-48 bg-gray-900 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-cyan-400 transition-colors duration-300 group overflow-hidden"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {image.previewUrl ? (
          <>
            <img
              src={image.previewUrl}
              alt="Preview"
              className="object-cover w-full h-full"
            />
            <button
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 p-1 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
              aria-label="Remove image"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </>
        ) : (
          <div className="text-center">
            {UploadIcon}
            <p className="mt-2 text-sm text-gray-400">
              <span className="font-semibold text-cyan-400">Click to upload</span> or drag and drop
            </p>
          </div>
        )}
      </label>
    </div>
  );
};

export default ImageUploadSlot;
