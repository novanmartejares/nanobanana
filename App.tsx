import React, { useState, useCallback, useEffect } from 'react';
import ImageUploadSlot from './components/ImageUploadSlot';
import Spinner from './components/Spinner';
import ImageModal from './components/ImageModal';
import ComparisonModal from './components/ComparisonModal';
import { editImages } from './services/geminiService';
import type { ImageFile, EditedContent } from './types';
import { WandIcon, DownloadIcon, CompareIcon } from './constants';

const suggestedPrompts = [
  'Change background to a beach',
  'Make it a cartoon',
  'Add a hat to the person',
  'Turn the sky into a galaxy',
  'Give it a vintage photo effect',
  'Add sunglasses',
  'Place a cat on the sofa',
];

const App: React.FC = () => {
  const [images, setImages] = useState<ImageFile[]>([
    { id: 1, file: null, previewUrl: null },
    { id: 2, file: null, previewUrl: null },
  ]);
  const [prompt, setPrompt] = useState<string>('');
  const [results, setResults] = useState<EditedContent[] | null>(null);
  const [generationCount, setGenerationCount] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [comparisonTarget, setComparisonTarget] = useState<{ result: EditedContent; index: number } | null>(null);


  useEffect(() => {
    // Cleanup object URLs to prevent memory leaks
    return () => {
      images.forEach(image => {
        if (image.previewUrl) {
          URL.revokeObjectURL(image.previewUrl);
        }
      });
    };
  }, [images]);

  const handleFileChange = useCallback((id: number, file: File | null) => {
    setImages(prevImages =>
      prevImages.map(image => {
        if (image.id === id) {
          // Revoke old URL if it exists
          if (image.previewUrl) {
            URL.revokeObjectURL(image.previewUrl);
          }
          const newPreviewUrl = file ? URL.createObjectURL(file) : null;
          return { ...image, file, previewUrl: newPreviewUrl };
        }
        return image;
      })
    );
  }, []);

  const handleSubmit = useCallback(async () => {
    const uploadedFiles = images.map(img => img.file).filter((file): file is File => file !== null);

    if (uploadedFiles.length === 0) {
      setError('Please upload at least one image.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please provide a prompt.');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const promises = Array.from({ length: generationCount }, () => 
        editImages(uploadedFiles, prompt)
      );
      const responses = await Promise.all(promises);
      setResults(responses);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  }, [images, prompt, generationCount]);

  const handleDownload = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const uploadedImageCount = images.filter(img => img.file).length;
  const isButtonDisabled = loading || uploadedImageCount === 0 || !prompt.trim();

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4 sm:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
            Papa Vanz Image Fusion
          </h1>
          <p className="mt-2 text-lg text-gray-400">Edit images with the power of Gemini.</p>
        </header>

        <main className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl shadow-2xl border border-gray-700">
          <div className="space-y-6">
            <div>
              <label className="text-lg font-semibold text-gray-200">1. Upload Image(s)</label>
              <div className="flex flex-col sm:flex-row mt-2 -mx-2">
                {images.map((image, index) => (
                  <ImageUploadSlot
                    key={image.id}
                    image={image}
                    onFileChange={handleFileChange}
                    label={index === 0 ? 'Image 1 (Required)' : 'Image 2 (Optional)'}
                  />
                ))}
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="prompt-input" className="text-lg font-semibold text-gray-200">2. Describe Your Edit</label>
                <div className="flex items-center space-x-2">
                    <label htmlFor="generation-count" className="text-sm font-medium text-gray-400">Generations:</label>
                    <select
                        id="generation-count"
                        value={generationCount}
                        onChange={(e) => setGenerationCount(Number(e.target.value))}
                        className="bg-gray-900 border border-gray-600 rounded-md py-1 px-2 text-sm focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500"
                        aria-label="Number of images to generate"
                    >
                        <option value={1}>1</option>
                        <option value={2}>2</option>
                        <option value={3}>3</option>
                        <option value={4}>4</option>
                    </select>
                </div>
              </div>
              
              <div className="mb-3">
                <p className="text-sm text-gray-400 mb-2">Need inspiration? Try these:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedPrompts.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPrompt(p)}
                      disabled={loading}
                      className="bg-gray-700 hover:bg-cyan-600 text-gray-200 text-xs font-medium py-1 px-3 rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label={`Use prompt: ${p}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                id="prompt-input"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'make the car red' or 'add a cat sitting on the fence'"
                className="w-full h-24 p-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-300 resize-none"
              />
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={isButtonDisabled}
              className="w-full flex items-center justify-center text-lg font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:saturate-50 transform hover:scale-105"
            >
              {WandIcon}
              {loading ? 'Generating...' : `Generate ${generationCount} Image${generationCount > 1 ? 's' : ''}`}
            </button>
          </div>
        </main>

        <section className="mt-8">
          {error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}

          {loading && <Spinner />}

          {results && results.length > 0 && (
            <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700 animate-fade-in">
              <h2 className="text-2xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Results</h2>
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {results.map((result, index) => (
                  <div key={index} className="bg-gray-900/50 p-4 rounded-xl border border-gray-700 flex flex-col space-y-4">
                    {result.imageUrl && (
                      <div className="space-y-4">
                        <button
                          onClick={() => setZoomedImage(result.imageUrl)}
                          className="block w-full rounded-lg overflow-hidden group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500"
                          aria-label={`View larger image for result ${index + 1}`}
                        >
                          <img 
                            src={result.imageUrl} 
                            alt={`Generated result ${index + 1}`} 
                            className="rounded-lg shadow-lg w-full transition-transform duration-300 group-hover:scale-105" 
                          />
                        </button>
                        <div className="flex space-x-2">
                           <button
                              onClick={() => handleDownload(result.imageUrl!, `generated-image-${index + 1}.png`)}
                              className="w-full flex items-center justify-center text-md font-semibold py-2 px-4 rounded-lg transition-colors duration-300 ease-in-out bg-gray-700 hover:bg-cyan-600 text-white"
                              aria-label={`Download generated image ${index + 1}`}
                            >
                              {DownloadIcon}
                              Download
                            </button>
                             <button
                              onClick={() => setComparisonTarget({ result, index })}
                              className="w-full flex items-center justify-center text-md font-semibold py-2 px-4 rounded-lg transition-colors duration-300 ease-in-out bg-gray-700 hover:bg-purple-600 text-white"
                              aria-label={`Compare generated image ${index + 1}`}
                            >
                              {CompareIcon}
                              Compare
                            </button>
                        </div>
                      </div>
                    )}
                    {result.text && (
                      <p className="text-gray-300 leading-relaxed text-base italic p-3 bg-gray-800 rounded-lg border-l-4 border-cyan-400">
                        {result.text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
      {zoomedImage && (
        <ImageModal 
          imageUrl={zoomedImage} 
          onClose={() => setZoomedImage(null)} 
        />
      )}
      {comparisonTarget && results && (
        <ComparisonModal
            mainResult={comparisonTarget.result}
            mainResultIndex={comparisonTarget.index}
            allResults={results}
            originalImages={images.filter(img => img.file)}
            onClose={() => setComparisonTarget(null)}
        />
      )}
    </div>
  );
};

export default App;