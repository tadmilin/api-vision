// Types for Handwriting Analysis Dashboard

export interface TextAnnotation {
  description: string;
  boundingPoly?: BoundingPoly;
  locale?: string;
}

export interface BoundingPoly {
  vertices: Vertex[];
}

export interface Vertex {
  x: number;
  y: number;
}

export interface Word {
  text: string;
  confidence: number;
  boundingBox?: BoundingPoly;
}

export interface Paragraph {
  text: string;
  words: Word[];
  confidence: number;
  boundingBox?: BoundingPoly;
}

export interface Block {
  paragraphs: Paragraph[];
  blockType: string;
  confidence: number;
  boundingBox?: BoundingPoly;
}

export interface Page {
  blocks: Block[];
  width: number;
  height: number;
  confidence: number;
}

export interface AnalysisResult {
  success: boolean;
  fullText: string;
  pages: Page[];
  textAnnotations: TextAnnotation[];
  confidence: number;
  languageCode?: string;
  processingTime: number;
  error?: string;
}

export interface UploadedImage {
  file: File;
  preview: string;
  id: string;
}

export interface AnalysisState {
  status: 'idle' | 'uploading' | 'analyzing' | 'success' | 'error';
  result: AnalysisResult | null;
  error: string | null;
}

// API Request/Response types
export interface AnalyzeRequest {
  image: string; // Base64 encoded image
  features?: VisionFeature[];
}

export interface VisionFeature {
  type: 'DOCUMENT_TEXT_DETECTION' | 'TEXT_DETECTION' | 'HANDWRITING_DETECTION';
  maxResults?: number;
}

export interface AnalyzeResponse {
  success: boolean;
  data?: AnalysisResult;
  error?: string;
}

// Configuration types
export interface VisionConfig {
  maxFileSize: number;
  allowedTypes: string[];
  features: VisionFeature[];
}

export const DEFAULT_CONFIG: VisionConfig = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  features: [{ type: 'DOCUMENT_TEXT_DETECTION' }],
};
