import jsQR from 'jsqr';
import type { TicketData } from '../types/ticket';

export interface OcrProgress {
  status: string;
  progress: number;
}

const ACCEPTED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp', 'application/pdf']);
const MAX_FILE_BYTES = 20 * 1024 * 1024;

export function validateImportFile(file: File): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const isAcceptedExt = ['png', 'jpg', 'jpeg', 'webp', 'pdf'].includes(ext);
  if (!ACCEPTED_MIME.has(file.type) && !isAcceptedExt) {
    return 'Please choose a PNG, JPG, WEBP screenshot or PDF ticket.';
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'This file is larger than 20 MB. Please try a smaller screenshot or PDF.';
  }
  return null;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function compressPosterImage(
  file: File,
  maxWidth = 960,
  quality = 0.82
): Promise<string> {
  const raw = await fileToDataUrl(file);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(raw);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(raw);
    img.src = raw;
  });
}

export async function decodeQrFromImage(dataUrl: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 1100;
        const scale = Math.max(img.width, img.height) > maxSide ? maxSide / Math.max(img.width, img.height) : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });
        resolve(code?.data?.trim() || null);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export async function extractPdfText(
  file: File
): Promise<{ text: string; isImageOnly: boolean; firstPageDataUrl?: string }> {
  const pdfjs = await import('pdfjs-dist');
  const workerModule = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;

  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;
  const maxPages = Math.min(doc.numPages, 3);
  const chunks: string[] = [];

  for (let i = 1; i <= maxPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Array.isArray(item.transform) ? item.transform[5] : 0;
      if (lastY !== null && Math.abs(y - lastY) > 5) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine += (currentLine ? ' ' : '') + item.str;
      }
      lastY = y;
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    chunks.push(lines.join('\n'));
  }

  const text = chunks.join('\n').trim();
  if (text.length >= 24) {
    return { text, isImageOnly: false };
  }

  // Image-only PDF fallback: render page 1 for OCR
  const firstPage = await doc.getPage(1);
  const viewport = firstPage.getViewport({ scale: 1.8 });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { text: '', isImageOnly: true };

  await firstPage.render({ canvasContext: ctx, viewport, canvas }).promise;
  return {
    text,
    isImageOnly: true,
    firstPageDataUrl: canvas.toDataURL('image/png'),
  };
}

export async function runOcr(
  source: string | File,
  onProgress?: (p: OcrProgress) => void
): Promise<string> {
  const { createWorker } = await import('tesseract.js');
  onProgress?.({ status: 'Preparing ticket reader…', progress: 0.08 });

  const worker = await createWorker('eng', 1, {
    logger: (msg: { status?: string; progress?: number }) => {
      if (!onProgress) return;
      const pct = typeof msg.progress === 'number' ? msg.progress : 0;
      const label = msg.status?.includes('loading')
        ? 'Loading text reader…'
        : msg.status?.includes('initializing')
        ? 'Setting up reader…'
        : 'Reading your ticket…';
      onProgress({ status: label, progress: Math.max(0.1, Math.min(0.98, pct)) });
    },
  });

  try {
    const result = await worker.recognize(source);
    onProgress?.({ status: 'Extracting ticket details…', progress: 1 });
    return result.data.text ?? '';
  } finally {
    await worker.terminate();
  }
}

export function downsizePosterDataUrlForStorage(dataUrl: string, maxWidth = 600): Promise<string> {
  if (!dataUrl || dataUrl.startsWith('data:image/svg+xml')) return Promise.resolve(dataUrl);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.width <= maxWidth && dataUrl.length < 180_000) {
        resolve(dataUrl);
        return;
      }
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.76));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export type _UnusedTicketImport = TicketData;
