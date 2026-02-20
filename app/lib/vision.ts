import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AnalysisResult } from '../types';

export async function analyzeHandwriting(
  imageBuffer: Buffer,
  mimeType: string = 'image/jpeg'
): Promise<AnalysisResult> {
  const startTime = Date.now();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      fullText: '',
      pages: [],
      textAnnotations: [],
      confidence: 0,
      processingTime: Date.now() - startTime,
      error: 'Missing GEMINI_API_KEY environment variable',
    };
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const imagePart = {
      inlineData: {
        data: imageBuffer.toString('base64'),
        mimeType,
      },
    };

    const prompt = `คุณเป็นผู้เชี่ยวชาญด้านการอ่านลายมือภาษาไทยและภาษาอังกฤษ

ภาพนี้เป็นกระดาษที่มีข้อความเขียนด้วยลายมือ

สิ่งที่ต้องการ:
- อ่านเฉพาะ **ข้อความหลักที่เขียนด้วยลายมือ** เท่านั้น
- รักษาโครงสร้างบรรทัดให้เหมือนต้นฉบับ
- ถ้าภาพหมุน ให้หมุนมุมมองแล้วอ่านใหม่

สิ่งที่ต้องละเว้น (ห้ามนำมาใส่ในคำตอบ):
- ตัวอักษรพิมพ์บนกระดาษ (เช่น ลายน้ำ, เลขหน้า, บรรทัดกระดาษ)
- ตัวอักษรที่อยู่ขอบภาพหรือไม่ใช่เนื้อหาหลัก
- สัญลักษณ์หรือตัวอักษรที่คุณไม่แน่ใจว่าเป็นส่วนหนึ่งของข้อความหลัก

ตอบเฉพาะข้อความลายมือที่อ่านได้เท่านั้น ไม่ต้องอธิบาย ไม่ต้องใส่ prefix ใดๆ`;

    const result = await model.generateContent([prompt, imagePart]);
    const fullText = result.response.text().trim();

    const confidence = 0.9;
    const languageCode = 'th';

    // Build a simple page/paragraph structure for compatibility
    const words = fullText.split(/\s+/).filter(Boolean).map((w) => ({
      text: w,
      confidence,
    }));

    const pages = fullText
      ? [
          {
            blocks: [
              {
                paragraphs: [{ text: fullText, words, confidence }],
                blockType: 'TEXT',
                confidence,
              },
            ],
            width: 0,
            height: 0,
            confidence,
          },
        ]
      : [];

    return {
      success: true,
      fullText,
      pages,
      textAnnotations: fullText ? [{ description: fullText }] : [],
      confidence,
      languageCode,
      processingTime: Date.now() - startTime,
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Gemini API Error:', errorMessage);

    return {
      success: false,
      fullText: '',
      pages: [],
      textAnnotations: [],
      confidence: 0,
      processingTime: Date.now() - startTime,
      error: errorMessage,
    };
  }
}

// Utility function to validate image
export function validateImage(
  buffer: Buffer,
  mimeType: string,
  maxSize: number = 10 * 1024 * 1024,
  allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
): { valid: boolean; error?: string } {
  if (buffer.length > maxSize) {
    return {
      valid: false,
      error: `File size exceeds maximum allowed size of ${Math.round(maxSize / 1024 / 1024)}MB`,
    };
  }

  if (!allowedTypes.includes(mimeType)) {
    return {
      valid: false,
      error: `File type "${mimeType}" is not allowed. Allowed types: ${allowedTypes.join(', ')}`,
    };
  }

  return { valid: true };
}
