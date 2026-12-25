import { useRef, useState } from 'react';
import {
  X,
  Search,
  Trash2,
  Copy,
  Printer,
  Download,
  Upload,
  CheckSquare,
  Square,
  Pencil,
} from 'lucide-react';
import { exportWalletJson, type WalletImportResult } from '../lib/storage';
import { formatTicketDate } from '../lib/tickets';
import type { TicketCategory, TicketData } from '../types/ticket';

export interface WalletDrawerProps {
  open: boolean;
  tickets: TicketData[];
  selectedPrintIds: string[];
  onClose: () => void;
  onEdit: (ticket: TicketData) => void;
  onDuplicate: (ticket: TicketData) => void;
  onDelete: (id: string) => void;
  onToggleSelectPrint: (id: string) => void;
  onBatchPrint: () => void;
  onImportJson: (json: string) => WalletImportResult;
}

export function WalletDrawer({
  open,
  tickets,
  selectedPrintIds,
  onClose,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleSelectPrint,
  onBatchPrint,
  onImportJson,
}: WalletDrawerProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | TicketCategory>('all');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const filtered = tickets.filter((t) => {
    if (category !== 'all' && t.category !== category) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.venue.toLowerCase().includes(q) ||
      t.city.toLowerCase().includes(q) ||
      t.memoryNote.toLowerCase().includes(q)
    );
  });

  const handleExport = () => {
    const json = exportWalletJson(tickets);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stubpress-memories-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Saved a backup JSON of your memories.');
  };

  const handleImportFile = async (file: File) => {
    const text = await file.text();
    const res = onImportJson(text);
    setStatusMsg(
      res.ok
        ? `Restored ${res.importedCount} saved ticket${res.importedCount === 1 ? '' : 's'}.`
        : res.error ?? 'Could not import that backup file.'
    );
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-[#1F1C19]/35 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#D5CDC0] bg-[#F5F1E9] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDD5C7] px-5 py-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold leading-none text-[#1F1C19]">
              Memory Wallet
            </h2>
            <p className="mt-1 text-xs text-[#6B6359]">
              {tickets.length} saved stub{tickets.length === 1 ? '' : 's'} stored privately on this device
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Memory Wallet"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#625B52] transition hover:bg-[#E7E1D5] hover:text-[#1F1C19]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search & filters */}
        <div className="space-y-2.5 border-b border-[#DDD5C7] px-5 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8579]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies, concerts, venues, notes…"
              className="w-full rounded-lg border border-[#D5CDC0] bg-white py-1.5 pr-3 pl-8 text-xs text-[#1F1C19] placeholder:text-[#9C9387]"
            />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'cinema', 'concert', 'event'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                  category === cat
                    ? 'bg-[#1F1C19] text-[#FAF7F2]'
                    : 'bg-[#E9E3D7] text-[#5C544B] hover:text-[#1F1C19]'
                }`}
              >
                {cat === 'event' ? 'Shows' : cat}
              </button>
            ))}
          </div>
        </div>

        {statusMsg && (
          <div className="border-b border-[#DDD5C7] bg-[#FAF7F2] px-5 py-2 text-[11px] text-[#4C453E]">
            {statusMsg}
          </div>
        )}

        {/* Saved stubs list */}
        <div className="studio-scroll flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#CEC5B6] bg-[#FAF7F2] px-4 py-8 text-center">
              <p className="font-editorial text-xl text-[#3B3630]">Your shoebox is empty</p>
              <p className="mt-1 text-xs text-[#736B61]">
                Save a ticket stub from the studio to keep it here for reprinting anytime.
              </p>
            </div>
          ) : (
            filtered.map((t) => {
              const selected = selectedPrintIds.includes(t.id);
              return (
                <div
                  key={t.id}
                  className={`rounded-xl border p-3 transition ${
                    selected
                      ? 'border-[#9F2B2B] bg-white'
                      : 'border-[#D5CDC0] bg-[#FAF7F2] hover:border-[#BEB4A4]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      aria-label={selected ? 'Remove from print sheet' : 'Add to print sheet'}
                      onClick={() => onToggleSelectPrint(t.id)}
                      className="mt-0.5 text-[#7A7166] hover:text-[#9F2B2B]"
                    >
                      {selected ? (
                        <CheckSquare className="h-4 w-4 text-[#9F2B2B]" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </button>

                    {t.posterDataUrl ? (
                      <img
                        src={t.posterDataUrl}
                        alt=""
                        className="h-11 w-16 shrink-0 rounded border border-[#D5CDC0] object-cover"
                      />
                    ) : (
                      <div
                        style={{ backgroundColor: t.posterTint || '#4A2535' }}
                        className="h-11 w-16 shrink-0 rounded border border-[#D5CDC0]"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-[#1F1C19]">
                        {t.title || 'Untitled Memory'}
                      </p>
                      <p className="truncate text-[11px] text-[#6B6359]">
                        {t.venue || 'Venue'} • {formatTicketDate(t.date)}
                      </p>
                      {t.memoryNote && (
                        <p className="font-editorial mt-0.5 truncate text-xs italic text-[#7A7166]">
                          “{t.memoryNote}”
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-end gap-1.5 border-t border-[#E6DFD3] pt-2">
                    <button
                      type="button"
                      onClick={() => onEdit(t)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#3B3630] hover:bg-[#ECE6DA]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicate(t)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#3B3630] hover:bg-[#ECE6DA]"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(t.id)}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#8C2B2B] hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        <div className="space-y-2 border-t border-[#DDD5C7] bg-[#FAF7F2] px-5 py-3.5">
          {selectedPrintIds.length > 0 && (
            <button
              type="button"
              onClick={onBatchPrint}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#9F2B2B] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#832222]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print {selectedPrintIds.length} selected on one sheet
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={tickets.length === 0}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CEC5B6] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#1F1C19] transition hover:border-[#9F2B2B] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export backup
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#CEC5B6] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#1F1C19] transition hover:border-[#9F2B2B]"
            >
              <Upload className="h-3.5 w-3.5" />
              Restore backup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
