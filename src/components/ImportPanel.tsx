import { useRef, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Lock,
} from 'lucide-react';
import { DEMO_TICKETS } from '../data/presets';
import {
  decodeQrFromImage,
  extractPdfText,
  fileToDataUrl,
  runOcr,
  validateImportFile,
  type OcrProgress,
} from '../lib/importers';
import { parseTicketText } from '../lib/parser';
import type { TicketData, TicketSource } from '../types/ticket';

export interface ImportMeta {
  sourceImageUrl?: string;
  foundCount: number;
  missingFields: string[];
  detectedSource: TicketSource;
  detectedQr: boolean;
}

export interface ImportPanelProps {
  hasExistingContent: boolean;
  onApplyImport: (patch: Partial<TicketData>, meta: ImportMeta) => void;
  onLoadDemo: (demo: TicketData) => void;
  originalPreviewUrl?: string | null;
}

interface PendingImport {
  patch: Partial<TicketData>;
  meta: ImportMeta;
}

export function ImportPanel({
  hasExistingContent,
  onApplyImport,
  onLoadDemo,
  originalPreviewUrl,
}: ImportPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pasteText, setPasteText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<OcrProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingImport | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  const stageImport = (patch: Partial<TicketData>, meta: ImportMeta) => {
    if (hasExistingContent) {
      setPending({ patch, meta });
    } else {
      onApplyImport(patch, meta);
      const sourceText =
        meta.detectedSource === 'bookmyshow'
          ? 'BookMyShow'
          : meta.detectedSource === 'district'
          ? 'District'
          : 'your ticket';
      setNotice(
        `Found ${meta.foundCount} detail${meta.foundCount === 1 ? '' : 's'} from ${sourceText}${
          meta.detectedQr ? ' + original QR code' : ''
        }. Review them in Details whenever you're ready.`
      );
    }
  };

  const confirmReplace = () => {
    if (!pending) return;
    onApplyImport(pending.patch, pending.meta);
    setNotice(
      `Imported ${pending.meta.foundCount} field${pending.meta.foundCount === 1 ? '' : 's'}. Check Details to fine-tune anything.`
    );
    setPending(null);
  };

  const handleTextParse = () => {
    setError(null);
    setNotice(null);
    const trimmed = pasteText.trim();
    if (!trimmed) {
      setError('Paste a confirmation SMS, email, or WhatsApp text first.');
      return;
    }
    const result = parseTicketText(trimmed);
    stageImport(result.patch, {
      foundCount: result.foundFields.length,
      missingFields: result.missingFields,
      detectedSource: result.detectedSource,
      detectedQr: false,
    });
  };

  const handleFile = async (file: File) => {
    setError(null);
    setNotice(null);
    const validationErr = validateImportFile(file);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setBusy(true);
    setOcrProgress({ status: 'Reading file on your device…', progress: 0.05 });

    try {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let extractedText = '';
      let previewUrl: string | undefined;
      let qrPayload: string | null = null;

      if (isPdf) {
        const pdf = await extractPdfText(file);
        extractedText = pdf.text;
        previewUrl = pdf.firstPageDataUrl;
        if (pdf.isImageOnly && pdf.firstPageDataUrl) {
          qrPayload = await decodeQrFromImage(pdf.firstPageDataUrl);
          extractedText = await runOcr(pdf.firstPageDataUrl, setOcrProgress);
        }
      } else {
        previewUrl = await fileToDataUrl(file);
        qrPayload = await decodeQrFromImage(previewUrl);
        extractedText = await runOcr(previewUrl, setOcrProgress);
      }

      const result = parseTicketText(extractedText);
      const patch: Partial<TicketData> = {
        ...result.patch,
        ...(qrPayload ? { qrPayload } : {}),
      };

      stageImport(patch, {
        sourceImageUrl: previewUrl,
        foundCount: result.foundFields.length,
        missingFields: result.missingFields,
        detectedSource: result.detectedSource,
        detectedQr: Boolean(qrPayload),
      });

      if (result.confidence === 'low' && !hasExistingContent) {
        setNotice(
          'Read what we could — some fonts can be tricky. Open "Compare with original" below to fill any missed fields.'
        );
      }
    } catch {
      setError('Could not read this file automatically. You can paste the text or type the details directly.');
    } finally {
      setBusy(false);
      setOcrProgress(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Privacy reassurance */}
      <div className="flex items-start gap-2.5 rounded-lg border border-[#DDD5C7] bg-[#F4F0E7] px-3 py-2.5 text-xs text-[#575048]">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9F2B2B]" />
        <p className="leading-relaxed">
          Everything stays right in your browser. Your screenshots, PDFs, and booking codes never leave your device.
        </p>
      </div>

      {/* Drag & drop screenshot/PDF */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleFile(file);
        }}
        className={`relative rounded-xl border border-dashed p-5 text-center transition-colors ${
          dragging
            ? 'border-[#9F2B2B] bg-[#9F2B2B]/5'
            : 'border-[#C8BFB0] bg-[#FAF7F2] hover:border-[#9F2B2B]/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = '';
          }}
        />
        <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#EAE3D5] text-[#625B52]">
          <Upload className="h-4.5 w-4.5" />
        </div>
        <p className="text-sm font-medium text-[#1F1C19]">
          Drop a BookMyShow or District ticket
        </p>
        <p className="mt-0.5 text-xs text-[#6B6359]">
          PNG, JPG, WEBP screenshot or PDF (up to 20 MB)
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C9C0B0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1F1C19] shadow-2xs transition hover:border-[#9F2B2B] hover:text-[#9F2B2B] disabled:opacity-50"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          Choose file
        </button>

        {busy && ocrProgress && (
          <div className="mt-4 space-y-1.5 text-left">
            <div className="flex justify-between text-[11px] text-[#575048]">
              <span>{ocrProgress.status}</span>
              <span>{Math.round(ocrProgress.progress * 100)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5DEC9]">
              <div
                className="h-full rounded-full bg-[#9F2B2B] transition-all duration-300"
                style={{ width: `${Math.round(ocrProgress.progress * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Overwrite confirmation */}
      {pending && (
        <div className="rounded-xl border border-[#9F2B2B]/35 bg-[#FDF6F4] p-3.5 text-xs">
          <p className="font-medium text-[#1F1C19]">Replace current ticket details?</p>
          <p className="mt-1 text-[#625B52]">
            We found {pending.meta.foundCount} detail{pending.meta.foundCount === 1 ? '' : 's'}. Replacing will update the text fields on your current stub.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={confirmReplace}
              className="rounded-md bg-[#9F2B2B] px-3 py-1.5 font-medium text-white transition hover:bg-[#832222]"
            >
              Yes, replace
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="rounded-md border border-[#CFC7B9] bg-white px-3 py-1.5 font-medium text-[#1F1C19] transition hover:bg-[#F3EFE7]"
            >
              Keep current
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
          <p>{notice}</p>
        </div>
      )}

      {/* Paste confirmation text */}
      <div className="space-y-2">
        <label htmlFor="paste-confirmation" className="flex items-center gap-1.5 text-xs font-medium text-[#3B3630]">
          <FileText className="h-3.5 w-3.5 text-[#7A7166]" />
          Or paste your confirmation message
        </label>
        <textarea
          id="paste-confirmation"
          rows={4}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder="Paste your BookMyShow or District SMS, WhatsApp, or email text here…"
          className="w-full resize-y rounded-lg border border-[#D4CCB8] bg-[#FAF7F2] px-3 py-2 text-xs leading-relaxed text-[#1F1C19] placeholder:text-[#968D81]"
        />
        <button
          type="button"
          onClick={handleTextParse}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1F1C19] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#332E29]"
        >
          Read ticket text
        </button>
      </div>

      {/* Collapsible original preview */}
      {originalPreviewUrl && (
        <div className="rounded-lg border border-[#D4CCB8] bg-[#FAF7F2]">
          <button
            type="button"
            onClick={() => setShowOriginal((v) => !v)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-[#3B3630]"
          >
            <span>Compare with original</span>
            {showOriginal ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showOriginal && (
            <div className="border-t border-[#E3DCCF] p-2">
              <img
                src={originalPreviewUrl}
                alt="Uploaded original ticket"
                className="max-h-72 w-full rounded object-contain bg-white"
              />
            </div>
          )}
        </div>
      )}

      {/* Sample memories */}
      <div className="border-t border-[#DDD5C7] pt-4">
        <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-[#3B3630]">
          <Sparkles className="h-3.5 w-3.5 text-[#9F2B2B]" />
          Try a sample memory
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_TICKETS.map((demo) => {
            const shortName =
              demo.id.includes('coldplay')
                ? 'Coldplay'
                : demo.id.includes('zakir')
                ? 'Zakir Khan'
                : demo.title;
            return (
              <button
                key={demo.id}
                type="button"
                onClick={() => onLoadDemo(demo)}
                className="group rounded-lg border border-[#D5CDC0] bg-[#FAF7F2] px-2.5 py-2 text-left transition hover:border-[#9F2B2B]/60 hover:bg-white"
              >
                <span className="block truncate text-[11px] font-semibold text-[#1F1C19] group-hover:text-[#9F2B2B]">
                  {shortName}
                </span>
                <span className="block text-[10px] text-[#736B61] capitalize">
                  {demo.category === 'event' ? 'Comedy' : demo.category}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
