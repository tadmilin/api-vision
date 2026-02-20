'use client';

import {
  FileText,
  Clock,
  BarChart3,
  Languages,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useState } from 'react';
import type { AnalysisResult as AnalysisResultType } from '../types';

interface AnalysisResultProps {
  result: AnalysisResultType;
}

export default function AnalysisResult({ result }: AnalysisResultProps) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 dark:text-green-400';
    if (confidence >= 0.7) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.9) return 'High';
    if (confidence >= 0.7) return 'Medium';
    return 'Low';
  };

  const formatLanguage = (code?: string) => {
    if (!code) return 'Unknown';
    const languages: Record<string, string> = {
      en: 'English',
      th: 'Thai (ภาษาไทย)',
      ja: 'Japanese (日本語)',
      zh: 'Chinese (中文)',
      ko: 'Korean (한국어)',
      es: 'Spanish',
      fr: 'French',
      de: 'German',
    };
    return languages[code] || code.toUpperCase();
  };

  if (!result.fullText) {
    return (
      <div className="p-6 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl">
        <p className="text-amber-700 dark:text-amber-300 text-center">
          No text was detected in this image. Please try with a clearer image of
          handwritten text.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
            <BarChart3 className="w-4 h-4" />
            <span className="text-xs font-medium">Confidence</span>
          </div>
          <p
            className={`text-lg font-semibold ${getConfidenceColor(
              result.confidence
            )}`}
          >
            {(result.confidence * 100).toFixed(1)}%
          </p>
          <p className="text-xs text-zinc-400">
            {getConfidenceLabel(result.confidence)}
          </p>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
            <Clock className="w-4 h-4" />
            <span className="text-xs font-medium">Processing</span>
          </div>
          <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            {result.processingTime}ms
          </p>
          <p className="text-xs text-zinc-400">
            {result.processingTime < 1000 ? 'Fast' : 'Normal'}
          </p>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
            <Languages className="w-4 h-4" />
            <span className="text-xs font-medium">Language</span>
          </div>
          <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            {formatLanguage(result.languageCode)}
          </p>
          <p className="text-xs text-zinc-400">Detected</p>
        </div>

        <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-xl">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 mb-1">
            <FileText className="w-4 h-4" />
            <span className="text-xs font-medium">Characters</span>
          </div>
          <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            {result.fullText.length}
          </p>
          <p className="text-xs text-zinc-400">
            {result.fullText.split(/\s+/).filter(Boolean).length} words
          </p>
        </div>
      </div>

      {/* Extracted Text */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-100">
            Extracted Text
          </h3>
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-500" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
        <div className="p-4">
          <pre className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-200 font-sans text-base leading-relaxed">
            {result.fullText}
          </pre>
        </div>
      </div>

      {/* Detailed Analysis (Collapsible) */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
        >
          <h3 className="font-semibold text-zinc-800 dark:text-zinc-100">
            Detailed Analysis
          </h3>
          {showDetails ? (
            <ChevronUp className="w-5 h-5 text-zinc-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-zinc-400" />
          )}
        </button>

        {showDetails && (
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
            {result.pages.map((page, pageIndex) => (
              <div key={pageIndex} className="space-y-3">
                <h4 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Page {pageIndex + 1} ({page.width}x{page.height}px) - Confidence:{' '}
                  <span className={getConfidenceColor(page.confidence)}>
                    {(page.confidence * 100).toFixed(1)}%
                  </span>
                </h4>

                {page.blocks.map((block, blockIndex) => (
                  <div
                    key={blockIndex}
                    className="pl-4 border-l-2 border-zinc-200 dark:border-zinc-700 space-y-2"
                  >
                    <p className="text-xs font-medium text-zinc-400">
                      Block {blockIndex + 1} ({block.blockType}) -{' '}
                      <span className={getConfidenceColor(block.confidence)}>
                        {(block.confidence * 100).toFixed(1)}%
                      </span>
                    </p>

                    {block.paragraphs.map((para, paraIndex) => (
                      <div
                        key={paraIndex}
                        className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-xs text-zinc-400">
                            Paragraph {paraIndex + 1}
                          </span>
                          <span
                            className={`text-xs ${getConfidenceColor(
                              para.confidence
                            )}`}
                          >
                            {(para.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-sm text-zinc-700 dark:text-zinc-200">
                          {para.text}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {para.words.map((word, wordIndex) => (
                            <span
                              key={wordIndex}
                              className={`px-2 py-0.5 text-xs rounded ${
                                word.confidence >= 0.9
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                  : word.confidence >= 0.7
                                  ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                              }`}
                              title={`Confidence: ${(word.confidence * 100).toFixed(1)}%`}
                            >
                              {word.text}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
