import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import ComparisonSlider from './components/ComparisonSlider';
import { ImageState, AnalysisStatus } from './types';
import { analyzeImageDifferences } from './services/geminiService';

const App: React.FC = () => {
  // Initialize with 2 empty slots so user sees where to start
  const [images, setImages] = useState<ImageState[]>([
    { id: '1', file: null, previewUrl: null, base64: null },
    { id: '2', file: null, previewUrl: null, base64: null }
  ]);
  
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [analysisText, setAnalysisText] = useState<string>("");

  const handleImageUpdate = (id: string, file: File, result: string) => {
    setImages(prev => prev.map(img => 
      img.id === id ? { ...img, file, previewUrl: result, base64: result } : img
    ));
    
    // Reset analysis on change
    if (analysisStatus !== AnalysisStatus.IDLE) {
      setAnalysisStatus(AnalysisStatus.IDLE);
      setAnalysisText("");
    }
  };

  const addImageSlot = () => {
    const newId = (parseInt(images[images.length - 1]?.id || '0') + 1).toString();
    setImages([...images, { id: newId, file: null, previewUrl: null, base64: null }]);
  };

  const removeImageSlot = (idToRemove: string) => {
    setImages(prev => prev.filter(img => img.id !== idToRemove));
    if (analysisStatus !== AnalysisStatus.IDLE) {
      setAnalysisStatus(AnalysisStatus.IDLE);
    }
  };

  const handleAnalyze = async () => {
    const validImages = images.filter(img => img.base64 !== null);
    if (validImages.length < 2) return;

    setAnalysisStatus(AnalysisStatus.ANALYZING);
    try {
      const base64List = validImages.map(img => img.base64!);
      const result = await analyzeImageDifferences(base64List);
      setAnalysisText(result);
      setAnalysisStatus(AnalysisStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      setAnalysisText("Failed to analyze images. Please check your network or API key.");
      setAnalysisStatus(AnalysisStatus.ERROR);
    }
  };

  const filledImages = images.filter(img => img.previewUrl !== null);
  const canAnalyze = filledImages.length >= 2 && !!process.env.API_KEY;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="py-6 px-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                <path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" />
                <path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.332 1.39l.821 1.317c.24.383.645.643 1.11.71.386.054.77.113 1.152.177 1.432.239 2.429 1.493 2.429 2.909V18a3 3 0 01-3 3h-15a3 3 0 01-3-3V9.574c0-1.416.997-2.67 2.429-2.909.382-.064.766-.123 1.151-.178a1.56 1.56 0 001.11-.71l.822-1.315a2.942 2.942 0 012.332-1.39zM6.75 12.75a5.25 5.25 0 1110.5 0 5.25 5.25 0 01-10.5 0zm12-1.5a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">DiffView</h1>
          </div>
          <div className="text-sm text-slate-400 hidden sm:block">
             Multi-Image Comparison
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Controls Section */}
          <section className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-lg font-semibold text-slate-200">Images ({images.length})</h2>
               <button 
                onClick={addImageSlot}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-white transition-colors flex items-center gap-2"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                </svg>
                 Add Image
               </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((img, index) => (
                <div key={img.id} className="relative group">
                   <ImageUploader 
                    label={`Image ${index + 1}`} 
                    imageSrc={img.previewUrl} 
                    onImageSelected={(file, result) => handleImageUpdate(img.id, file, result)} 
                    color={index % 2 === 0 ? "blue" : "purple"}
                  />
                  {images.length > 2 && (
                    <button 
                      onClick={() => removeImageSlot(img.id)}
                      className="absolute top-8 right-2 p-1 bg-red-500/80 hover:bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Remove image"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Comparison Viewer */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Visual Comparison</h2>
              {canAnalyze && (
                <button 
                  onClick={handleAnalyze}
                  disabled={analysisStatus === AnalysisStatus.ANALYZING}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                    ${analysisStatus === AnalysisStatus.ANALYZING 
                      ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-lg hover:shadow-indigo-500/25'}
                  `}
                >
                  {analysisStatus === AnalysisStatus.ANALYZING ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing Sequence...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path d="M11.983 1.907a.75.75 0 00-1.292-.657l-8.5 9.5A.75.75 0 002.75 12h6.572l-1.283 6.093a.75.75 0 001.292.657l8.5-9.5A.75.75 0 0017.25 8h-6.572l1.305-6.093z" />
                      </svg>
                      Analyze Differences
                    </>
                  )}
                </button>
              )}
            </div>

            {filledImages.length >= 2 ? (
              <div className="w-full">
                <ComparisonSlider 
                  images={filledImages.map(img => img.previewUrl!)}
                  labels={filledImages.map(img => img.file?.name || "")}
                />
              </div>
            ) : (
              <div className="h-64 md:h-96 w-full rounded-xl bg-slate-800/30 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-500">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mb-3 opacity-50">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                <p>Upload at least 2 images to enable the comparison slider.</p>
              </div>
            )}
          </section>

          {/* AI Analysis Result */}
          {analysisStatus !== AnalysisStatus.IDLE && (
            <section className={`
              rounded-xl p-6 border transition-all duration-500
              ${analysisStatus === AnalysisStatus.ERROR ? 'bg-red-900/10 border-red-800' : 'bg-indigo-900/10 border-indigo-500/30'}
            `}>
              <h3 className={`text-lg font-semibold mb-3 ${analysisStatus === AnalysisStatus.ERROR ? 'text-red-400' : 'text-indigo-300'}`}>
                {analysisStatus === AnalysisStatus.ERROR ? 'Error' : 'AI Analysis Result'}
              </h3>
              <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed">
                {analysisText.split('\n').map((line, i) => (
                  <p key={i} className="mb-2">{line}</p>
                ))}
              </div>
            </section>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-500 text-sm border-t border-slate-800">
        <p>DiffView &copy; {new Date().getFullYear()} • Runs offline in your browser</p>
      </footer>
    </div>
  );
};

export default App;