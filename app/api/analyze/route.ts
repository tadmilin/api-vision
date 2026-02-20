import { NextRequest, NextResponse } from 'next/server';
import { analyzeHandwriting } from '@/app/lib/vision';
import { DEFAULT_CONFIG } from '@/app/types';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds timeout

export async function POST(request: NextRequest) {
  try {
    // Parse form data
    const formData = await request.formData();
    const file = formData.get('image') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Validate file type and size
    const maxSize = parseInt(
      process.env.MAX_FILE_SIZE || String(DEFAULT_CONFIG.maxFileSize)
    );
    const allowedTypes = process.env.ALLOWED_FILE_TYPES
      ? process.env.ALLOWED_FILE_TYPES.split(',')
      : DEFAULT_CONFIG.allowedTypes;

    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: `File too large. Max size: ${Math.round(maxSize / 1024 / 1024)}MB` },
        { status: 400 }
      );
    }

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: `File type "${file.type}" not allowed` },
        { status: 400 }
      );
    }

    // Get file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Analyze handwriting with Gemini
    const result = await analyzeHandwriting(buffer, file.type);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('API Error:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Internal server error';

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

// Health check endpoint
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'Handwriting Analysis API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
}
