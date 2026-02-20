'use client';

import { useState, useCallback } from 'react';
import { Sparkles, RotateCcw, AlertCircle, PenTool } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import AnalysisResult from './components/AnalysisResult';
import LoadingSpinner from './components/LoadingSpinner';
import type { UploadedImage, AnalysisResult as AnalysisResultType, AnalysisState } from './types';

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    status: 'idle',
    result: null,
    error: null,
  });

  const handleImageSelect = useCallback((image: UploadedImage) => {
    setSelectedImage(image);
    setAnalysisState({ status: 'idle', result: null, error: null });
  }, []);

  const handleClear = useCallback(() => {
    setSelectedImage(null);
    setAnalysisState({ status: 'idle', result: null, error: null });
  }, []);

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setAnalysisState({ status: 'analyzing', result: null, error: null });

    try {
      const formData = new FormData();
      formData.append('image', selectedImage.file);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Analysis failed');
      }

      setAnalysisState({
        status: 'success',
        result: data.data as AnalysisResultType,
        error: null,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setAnalysisState({
        status: 'error',
        result: null,
        error: errorMessage,
      });
    }
  };

  const handleReset = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.preview);
    }
    setSelectedImage(null);
    setAnalysisState({ status: 'idle', result: null, error: null });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-black">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <PenTool className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-zinc-800 dark:text-zinc-100">
                  Handwriting Analyzer
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Powered by Google Cloud Vision AI
                </p>
              </div>
            </div>
            {(analysisState.status === 'success' || analysisState.status === 'error') && (
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                New Analysis
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Upload Section */}
          <section className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                Upload Image
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Upload an image containing handwritten text for analysis
              </p>
            </div>

            <ImageUploader
              onImageSelect={handleImageSelect}
              onClear={handleClear}
              selectedImage={selectedImage}
              isDisabled={analysisState.status === 'analyzing'}
            />

            {/* Analyze Button */}
            {selectedImage && analysisState.status !== 'success' && (
              <div className="mt-6 flex justify-center">
                <button
                  onClick={handleAnalyze}
                  disabled={analysisState.status === 'analyzing'}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-5 h-5" />
                  Analyze Handwriting
                </button>
              </div>
            )}
          </section>

          {/* Loading State */}
          {analysisState.status === 'analyzing' && (
            <section className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
              <LoadingSpinner
                size="lg"
                message="Analyzing your handwriting..."
                submessage="This may take a few seconds"
              />
            </section>
          )}

          {/* Error State */}
          {analysisState.status === 'error' && analysisState.error && (
            <section className="bg-red-50 dark:bg-red-950/20 rounded-3xl border border-red-200 dark:border-red-900 p-6">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-red-700 dark:text-red-300">
                    Analysis Failed
                  </h3>
                  <p className="text-red-600 dark:text-red-400 mt-1">
                    {analysisState.error}
                  </p>
                  <button
                    onClick={handleAnalyze}
                    className="mt-4 px-4 py-2 text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Results Section */}
          {analysisState.status === 'success' && analysisState.result && (
            <section className="bg-white dark:bg-zinc-900 rounded-3xl shadow-sm border border-zinc-200 dark:border-zinc-800 p-6">
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  Analysis Results
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Text extracted from your handwritten image
                </p>
              </div>

              <AnalysisResult result={analysisState.result} />
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-auto">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <p className="text-center text-sm text-zinc-400 dark:text-zinc-500">
            Built with Next.js and Google Cloud Vision API
          </p>
        </div>
      </footer>
    </div>
  );
}
