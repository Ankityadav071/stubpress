import { useEffect } from 'react';
import { Copy, Scissors, Wallet } from 'lucide-react';
import { paginateStubs } from '../lib/tickets';
import { TicketRenderer } from './TicketRenderer';
import type { ExpandedStub, PrintFormat, TicketData } from '../types/ticket';

export interface PrintSheetItem {
  key: string;
  ticket: TicketData;
  stub: ExpandedStub;
}

export interface PrintSheetProps {
  items: PrintSheetItem[];
  format: PrintFormat;
  onFormatChange: (fmt: PrintFormat) => void;
  showCutMarks: boolean;
  onToggleCutMarks: () => void;
  onDuplicateForSecondSlot?: () => void;
  onPickSecondFromWallet?: () => void;
  sheetRef?: React.RefObject<HTMLDivElement | null>;
  firstPageRef?: React.RefObject<HTMLDivElement | null>;
}

const FORMAT_OPTIONS: Array<{ id: PrintFormat; label: string; hint: string }> = [
  { id: '4x6-2up', label: '4×6" (2 strips)', hint: '152.4 × 101.6mm • 2 tickets per photo print' },
  { id: '4x6-1up', label: '4×6" Card', hint: '152.4 × 101.6mm • 1 full-frame keepsake' },
  { id: 'a4', label: 'A4 Sheet', hint: '210 × 297mm • 3–4 tickets per cardstock sheet' },
];

export function PrintSheet({
  items,
  format,
  onFormatChange,
  showCutMarks,
  onToggleCutMarks,
  onDuplicateForSecondSlot,
  onPickSecondFromWallet,
  sheetRef,
  firstPageRef,
}: PrintSheetProps) {
  // Dynamically set physical @page dimensions so browser Print / Save PDF matches selected paper!
  useEffect(() => {
    const id = 'stubpress-page-size';
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    if (format === 'a4') {
      el.textContent = '@page { size: A4 portrait; margin: 10mm; }';
    } else {
      el.textContent = '@page { size: 152.4mm 101.6mm; margin: 0; }';
    }
  }, [format]);

  const pages = paginateStubs(
    items.map((it) => ({ ...it, style: it.ticket.style })),
    format
  );

  const activeFormatMeta = FORMAT_OPTIONS.find((f) => f.id === format) ?? FORMAT_OPTIONS[0];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* Paper selector & cut-mark toolbar */}
      <div className="no-print flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#D5CDC0] bg-[#FAF7F2]/95 px-3 py-2 shadow-2xs">
        <div className="flex gap-1 rounded-lg bg-[#EBE5D9] p-0.5">
          {FORMAT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onFormatChange(opt.id)}
              className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium transition ${
                format === opt.id
                  ? 'bg-white text-[#1F1C19] shadow-2xs'
                  : 'text-[#635B52] hover:text-[#1F1C19]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleCutMarks}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition ${
            showCutMarks
              ? 'border-[#9F2B2B]/40 bg-[#9F2B2B]/8 text-[#9F2B2B]'
              : 'border-[#D5CDC0] bg-white text-[#635B52]'
          }`}
        >
          <Scissors className="h-3.5 w-3.5" />
          Cut lines
        </button>

        <span className="hidden text-[10.5px] text-[#6E665C] sm:inline">{activeFormatMeta.hint}</span>
      </div>

      {/* Rendered physical sheets */}
      <div ref={sheetRef} className="print-only-root flex flex-col items-center gap-6">
        {pages.map((pageItems, pageIndex) => {
          const refProp = pageIndex === 0 ? firstPageRef : undefined;

          if (format === '4x6-2up') {
            return (
              <div key={`p-${pageIndex}`} className="flex flex-col items-center gap-1.5">
                {pages.length > 1 && (
                  <span className="no-print font-ticket-mono text-[10px] tracking-wider text-[#6E665C] uppercase">
                    4×6" Photo Sheet {pageIndex + 1} of {pages.length}
                  </span>
                )}
                <div
                  ref={refProp}
                  data-testid="print-page"
                  style={{ width: '152.4mm', height: '101.6mm' }}
                  className="print-page ticket-elevation relative flex flex-col overflow-hidden bg-white"
                >
                  {/* Top 6"x2" slot */}
                  <div
                    data-testid="print-slot"
                    style={{ width: '152.4mm', height: '50.8mm' }}
                    className="relative overflow-hidden"
                  >
                    <TicketRenderer
                      ticket={pageItems[0].ticket}
                      stub={pageItems[0].stub}
                      fitWidthMm={152.4}
                      fitHeightMm={50.8}
                    />
                  </div>

                  {/* Center dashed cut line */}
                  {showCutMarks && (
                    <div
                      data-testid="center-cut-line"
                      style={{ top: '50.8mm' }}
                      className="pointer-events-none absolute right-0 left-0 z-40 border-t border-dashed border-[#1F1C19]/55"
                    />
                  )}

                  {/* Bottom 6"x2" slot */}
                  {pageItems[1] ? (
                    <div
                      data-testid="print-slot"
                      style={{ width: '152.4mm', height: '50.8mm' }}
                      className="relative overflow-hidden"
                    >
                      <TicketRenderer
                        ticket={pageItems[1].ticket}
                        stub={pageItems[1].stub}
                        fitWidthMm={152.4}
                        fitHeightMm={50.8}
                      />
                    </div>
                  ) : (
                    <div
                      data-export-ignore="true"
                      style={{ width: '152.4mm', height: '50.8mm' }}
                      className="no-print flex flex-col items-center justify-center gap-2.5 bg-[#FAF7F2] px-6 text-center"
                    >
                      <p className="text-[11.5px] font-medium text-[#544D45]">
                        Second half of your 4×6" photo sheet is free
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {onDuplicateForSecondSlot && (
                          <button
                            type="button"
                            onClick={onDuplicateForSecondSlot}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#C8BFB0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1F1C19] transition hover:border-[#9F2B2B] hover:text-[#9F2B2B]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Duplicate this stub
                          </button>
                        )}
                        {onPickSecondFromWallet && (
                          <button
                            type="button"
                            onClick={onPickSecondFromWallet}
                            className="inline-flex items-center gap-1.5 rounded-md border border-[#C8BFB0] bg-white px-3 py-1.5 text-[11px] font-medium text-[#1F1C19] transition hover:border-[#9F2B2B] hover:text-[#9F2B2B]"
                          >
                            <Wallet className="h-3.5 w-3.5" />
                            Pick 2nd from Wallet
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          }

          if (format === '4x6-1up') {
            return (
              <div key={`p-${pageIndex}`} className="flex flex-col items-center gap-1.5">
                {pages.length > 1 && (
                  <span className="no-print font-ticket-mono text-[10px] tracking-wider text-[#6E665C] uppercase">
                    4×6" Card {pageIndex + 1} of {pages.length}
                  </span>
                )}
                <div
                  ref={refProp}
                  data-testid="print-page"
                  style={{ width: '152.4mm', height: '101.6mm' }}
                  className="print-page ticket-elevation relative flex items-center justify-center overflow-hidden bg-[#F7F3EC] p-[6mm]"
                >
                  {showCutMarks && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[3mm] border border-dashed border-[#1F1C19]/28"
                    />
                  )}
                  <div data-testid="print-slot" className="relative flex items-center justify-center">
                    <TicketRenderer
                      ticket={pageItems[0].ticket}
                      stub={pageItems[0].stub}
                      fitWidthMm={140.4}
                      fitHeightMm={89.6}
                    />
                  </div>
                </div>
              </div>
            );
          }

          // A4 Portrait sheet (210 x 297mm, printable area ~190 x 277mm)
          return (
            <div key={`p-${pageIndex}`} className="flex flex-col items-center gap-1.5">
              {pages.length > 1 && (
                <span className="no-print font-ticket-mono text-[10px] tracking-wider text-[#6E665C] uppercase">
                  A4 Page {pageIndex + 1} of {pages.length}
                </span>
              )}
              <div
                ref={refProp}
                data-testid="print-page"
                style={{ width: '190mm', minHeight: '266mm' }}
                className="print-page ticket-elevation relative flex flex-col items-center justify-start gap-[8mm] bg-white px-[6mm] py-[8mm]"
              >
                {pageItems.map((item) => (
                  <div
                    key={item.key}
                    data-testid="print-slot"
                    style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
                    className={`relative p-[1.5mm] ${
                      showCutMarks ? 'outline outline-1 outline-dashed outline-[#1F1C19]/35' : ''
                    }`}
                  >
                    <TicketRenderer ticket={item.ticket} stub={item.stub} />
                  </div>
                ))}
                <p className="no-print mt-auto pt-4 font-ticket-mono text-[8.5px] tracking-[0.14em] text-[#9A9185] uppercase">
                  StubPress • Print at 100% scale on 180–250 GSM matte cardstock
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
