import React, { useEffect } from 'react';
import { CloseIcon } from '../constants';

interface ImageModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ImageModal: React.FC<ImageModalProps> = ({ imageUrl, onClose }) => {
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

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 animate-fade-in-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="relative max-w-4xl max-h-[90vh] p-4 animate-zoom-in-content"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-0 right-0 z-10 p-2 text-white bg-gray-800 rounded-full hover:bg-gray-700 transition-colors"
          aria-label="Close image view"
        >
          {CloseIcon}
        </button>
        <img
          src={imageUrl}
          alt="Zoomed-in result"
          className="rounded-lg shadow-2xl w-auto h-auto max-w-full max-h-[calc(90vh-2rem)] object-contain"
        />
      </div>
    </div>
  );
};

export default ImageModal;
