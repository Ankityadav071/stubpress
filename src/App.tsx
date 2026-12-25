import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Download,
  Info,
  Printer,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Wallet,
  X,
  FilePlus2,
} from 'lucide-react';
import { DEMO_TICKETS, createBlankTicket } from './data/presets';
import { expandTicketStubs } from './lib/tickets';
import { exportNodeAsPng, slugifyFilename } from './lib/export';
import { downsizePosterDataUrlForStorage } from './lib/importers';
import {
  deleteWalletTicket,
  importWalletJson,
  loadWallet,
  saveWalletTicket,
} from './lib/storage';
import { ImportPanel, type ImportMeta } from './components/ImportPanel';
import { DetailsForm } from './components/DetailsForm';
import { StylePanel } from './components/StylePanel';
import { TicketRenderer } from './components/TicketRenderer';
import { PrintSheet, type PrintSheetItem } from './components/PrintSheet';
import { WalletDrawer } from './components/WalletDrawer';
import type { DisplaySettings, PrintFormat, TicketData } from './types/ticket';

type StudioTab = 'import' | 'details' | 'style';
type StageMode = 'ticket' | 'sheet';

export default function App() {
  const [ticket, setTicket] = useState<TicketData>(() => ({
    ...DEMO_TICKETS[0],
    id: globalThis.crypto.randomUUID(),
  }));
  const [tab, setTab] = useState<StudioTab>('details');
  const [stageMode, setStageMode] = useState<StageMode>('ticket');
  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('preview');
  const [printFormat, setPrintFormat] = useState<PrintFormat>('4x6-2up');
  const [showCutMarks, setShowCutMarks] = useState(true);
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(null);
  const [showPrintTip, setShowPrintTip] = useState(false);

  const [wallet, setWallet] = useState<TicketData[]>(() => loadWallet());
  const [walletOpen, setWalletOpen] = useState(false);
  const [selectedPrintIds, setSelectedPrintIds] = useState<string[]>([]);
  const [batchPrintActive, setBatchPrintActive] = useState(false);
  const [extraSlotTickets, setExtraSlotTickets] = useState<TicketData[]>([]);

  const [toast, setToast] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const singleTicketRef = useRef<HTMLDivElement>(null);
  const firstPageRef = useRef<HTMLDivElement>(null);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const updateTicket = (patch: Partial<TicketData>) => {
    setTicket((prev) => ({
      ...prev,
      ...patch,
      updatedAt: Date.now(),
    }));
  };

  const updateDisplay = (patch: Partial<DisplaySettings>) => {
    setTicket((prev) => ({
      ...prev,
      display: {
        ...prev.display,
        ...patch,
      },
      updatedAt: Date.now(),
    }));
  };

  const handleApplyImport = (patch: Partial<TicketData>, meta: ImportMeta) => {
    setTicket((prev) => ({
      ...prev,
      subtitle: '',
      memoryNote: '',
      pricePerTicket: '',
      qrPayload: '',
      ...patch,
      updatedAt: Date.now(),
    }));
    setExtraSlotTickets([]);
    setBatchPrintActive(false);
    if (meta.sourceImageUrl) setOriginalPreviewUrl(meta.sourceImageUrl);
    setTab('details');
    notify(
      meta.foundCount > 0
        ? `Filled ${meta.foundCount} detail${meta.foundCount === 1 ? '' : 's'} — take a quick look.`
        : 'Ready for your details.'
    );
  };

  const handleLoadDemo = (demo: TicketData) => {
    setTicket({
      ...demo,
      id: globalThis.crypto.randomUUID(),
      display: { ...demo.display },
    });
    setOriginalPreviewUrl(null);
    setBatchPrintActive(false);
    setExtraSlotTickets([]);
    if (demo.style === 'poster-cinema') {
      setPrintFormat('4x6-2up');
    }
    notify(`Loaded “${demo.title}” memory.`);
  };

  const handleNewBlank = () => {
    setTicket(createBlankTicket('cinema'));
    setOriginalPreviewUrl(null);
    setBatchPrintActive(false);
    setExtraSlotTickets([]);
    setTab('import');
    setMobileView('edit');
    notify('Started a fresh keepsake ticket.');
  };

  const handlePosterUploaded = (dataUrl: string, sampledTint: string) => {
    updateTicket({
      posterDataUrl: dataUrl,
      posterTint: sampledTint,
      useAutoTint: true,
      posterZoom: 1,
      posterOffsetX: 0,
      posterOffsetY: 0,
    });
    notify('Poster added — matched the ticket tint automatically.');
  };

  const handleSaveToWallet = async () => {
    const storedPoster = await downsizePosterDataUrlForStorage(ticket.posterDataUrl, 600);
    const toSave: TicketData = {
      ...ticket,
      posterDataUrl: storedPoster,
      updatedAt: Date.now(),
    };
    const res = saveWalletTicket(toSave);
    setWallet(res.tickets);
    notify(res.ok ? 'Saved to your Memory Wallet.' : res.error ?? 'Could not save right now.');
  };

  const handleDeleteWallet = (id: string) => {
    const res = deleteWalletTicket(id);
    setWallet(res.tickets);
    setSelectedPrintIds((prev) => prev.filter((x) => x !== id));
    notify(res.ok ? 'Removed from your Memory Wallet.' : res.error ?? 'Could not delete.');
  };

  const handleDuplicateWallet = (item: TicketData) => {
    const copy: TicketData = {
      ...item,
      id: globalThis.crypto.randomUUID(),
      title: item.title ? `${item.title} (Copy)` : 'Copy',
      display: { ...item.display },
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const res = saveWalletTicket(copy);
    setWallet(res.tickets);
    notify('Created a copy in your Memory Wallet.');
  };

  const handleToggleSelectPrint = (id: string) => {
    setSelectedPrintIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const activeStubs = useMemo(() => expandTicketStubs(ticket), [ticket]);

  const sheetItems: PrintSheetItem[] = useMemo(() => {
    if (batchPrintActive && selectedPrintIds.length > 0) {
      const picked = selectedPrintIds
        .map((id) => wallet.find((t) => t.id === id))
        .filter((t): t is TicketData => Boolean(t));
      return picked.flatMap((t) =>
        expandTicketStubs(t).map((stub, idx) => ({
          key: `${t.id}-${idx}`,
          ticket: t,
          stub,
        }))
      );
    }

    const base = activeStubs.map((stub, idx) => ({
      key: `${ticket.id}-${idx}`,
      ticket,
      stub,
    }));

    const extras = extraSlotTickets.flatMap((ext, eIdx) =>
      expandTicketStubs(ext).map((stub, sIdx) => ({
        key: `extra-${eIdx}-${sIdx}`,
        ticket: ext,
        stub,
      }))
    );

    return [...base, ...extras];
  }, [batchPrintActive, selectedPrintIds, wallet, activeStubs, ticket, extraSlotTickets]);

  const handleDownloadPng = async () => {
    setExporting(true);
    try {
      const slug = slugifyFilename(ticket.title);
      if (stageMode === 'sheet' && firstPageRef.current) {
        if (printFormat === '4x6-2up' || printFormat === '4x6-1up') {
          await exportNodeAsPng(firstPageRef.current, {
            filename: `${slug}-4x6-print.png`,
            width: 1800,
            height: 1200,
            backgroundColor: '#FFFFFF',
          });
          notify('Exported 4×6" photo-print PNG (1800 × 1200 px, 300 DPI).');
        } else {
          await exportNodeAsPng(firstPageRef.current, {
            filename: `${slug}-a4-sheet.png`,
            pixelRatio: 2.5,
            backgroundColor: '#FFFFFF',
          });
          notify('Exported A4 print sheet PNG.');
        }
      } else if (singleTicketRef.current) {
        await exportNodeAsPng(singleTicketRef.current, {
          filename: `${slug}-ticket-stub.png`,
          pixelRatio: 3,
        });
        notify('Saved crisp high-res ticket PNG.');
      }
    } catch {
      notify('Could not export image — try Print / Save PDF instead.');
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    if (stageMode !== 'sheet') {
      setStageMode('sheet');
      window.setTimeout(() => window.print(), 120);
    } else {
      window.print();
    }
  };

  const handleDuplicateForSecondSlot = () => {
    setExtraSlotTickets((prev) => [...prev, { ...ticket, id: globalThis.crypto.randomUUID() }]);
    notify('Filled the bottom slot on your 4×6" print.');
  };

  const hasExistingContent = Boolean(ticket.title.trim() || ticket.venue.trim() || ticket.bookingId.trim());

  return (
    <div className="flex min-h-screen flex-col bg-[#F0ECE4] text-[#1F1C19]">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[#D6CEC0] bg-[#F5F1E9]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="font-editorial text-[26px] font-bold leading-none tracking-[-0.02em] text-[#1F1C19]">
            StubPress
          </h1>
          <span className="hidden text-xs text-[#6B6359] md:inline">
            Turn your digital tickets into memories you can hold.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNewBlank}
            className="hidden items-center gap-1.5 rounded-lg border border-[#D4CCB8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#3B3630] transition hover:border-[#9F2B2B] hover:text-[#9F2B2B] sm:inline-flex"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            New stub
          </button>
          <button
            type="button"
            onClick={() => setWalletOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CCB8] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1F1C19] transition hover:border-[#9F2B2B]"
          >
            <Wallet className="h-3.5 w-3.5 text-[#9F2B2B]" />
            <span>Wallet</span>
            {wallet.length > 0 && (
              <span className="rounded-full bg-[#9F2B2B] px-1.5 py-[1px] font-ticket-mono text-[10px] text-white">
                {wallet.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#9F2B2B] px-3.5 py-1.5 text-xs font-medium text-white shadow-2xs transition hover:bg-[#832222]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </button>
        </div>
      </header>

      {/* Mobile Edit/Preview switch */}
      <div className="no-print border-b border-[#D6CEC0] bg-[#EFEAE0] px-4 py-2 lg:hidden">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#E3DCCF] p-0.5">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`rounded-md py-1.5 text-xs font-medium transition ${
              mobileView === 'edit' ? 'bg-[#FAF7F2] text-[#1F1C19] shadow-2xs' : 'text-[#625B52]'
            }`}
          >
            Edit Ticket
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`rounded-md py-1.5 text-xs font-medium transition ${
              mobileView === 'preview' ? 'bg-[#FAF7F2] text-[#1F1C19] shadow-2xs' : 'text-[#625B52]'
            }`}
          >
            Preview & Print
          </button>
        </div>
      </div>

      {/* Main 2-column Craft Studio */}
      <main className="flex flex-1 flex-col lg:flex-row">
        {/* Left Control Studio */}
        <aside
          className={`no-print w-full shrink-0 border-r border-[#D6CEC0] bg-[#F5F1E9] lg:flex lg:h-[calc(100vh-59px)] lg:w-[420px] lg:flex-col ${
            mobileView === 'edit' ? 'flex flex-col' : 'hidden'
          }`}
        >
          {/* Studio Tabs */}
          <div className="grid grid-cols-3 border-b border-[#DDD5C7] bg-[#F2EDE4] px-3 pt-2">
            {(
              [
                { id: 'import', label: 'Import', icon: Upload },
                { id: 'details', label: 'Details', icon: SlidersHorizontal },
                { id: 'style', label: 'Style', icon: Sparkles },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex items-center justify-center gap-1.5 border-b-2 pb-2.5 pt-1 text-xs font-medium transition ${
                    active
                      ? 'border-[#9F2B2B] text-[#1F1C19]'
                      : 'border-transparent text-[#6B6359] hover:text-[#1F1C19]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="studio-scroll flex-1 overflow-y-auto px-4 py-4 pb-20 lg:pb-6">
            {tab === 'import' && (
              <ImportPanel
                hasExistingContent={hasExistingContent}
                onApplyImport={handleApplyImport}
                onLoadDemo={handleLoadDemo}
                originalPreviewUrl={originalPreviewUrl}
              />
            )}
            {tab === 'details' && (
              <DetailsForm
                ticket={ticket}
                onChange={updateTicket}
                onPosterUploaded={handlePosterUploaded}
              />
            )}
            {tab === 'style' && (
              <StylePanel
                ticket={ticket}
                onChange={updateTicket}
                onDisplayChange={updateDisplay}
              />
            )}
          </div>
        </aside>

        {/* Right Drafting Mat Stage */}
        <section
          className={`studio-mat relative flex flex-1 flex-col lg:h-[calc(100vh-59px)] ${
            mobileView === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Stage Top Toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2 sm:px-6">
            <div className="flex items-center gap-1 rounded-lg border border-[#CEC5B6] bg-[#FAF7F2]/90 p-0.5 shadow-2xs">
              <button
                type="button"
                onClick={() => setStageMode('ticket')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  stageMode === 'ticket'
                    ? 'bg-[#1F1C19] text-[#FAF7F2]'
                    : 'text-[#5E564C] hover:text-[#1F1C19]'
                }`}
              >
                Ticket View
              </button>
              <button
                type="button"
                onClick={() => setStageMode('sheet')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  stageMode === 'sheet'
                    ? 'bg-[#1F1C19] text-[#FAF7F2]'
                    : 'text-[#5E564C] hover:text-[#1F1C19]'
                }`}
              >
                Print Sheet
              </button>
            </div>

            <div className="relative flex items-center gap-2">
              {batchPrintActive && (
                <button
                  type="button"
                  onClick={() => setBatchPrintActive(false)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#9F2B2B]/35 bg-[#FDF6F4] px-2.5 py-1 text-[11px] font-medium text-[#9F2B2B]"
                >
                  Batch mode ({selectedPrintIds.length}) <X className="h-3 w-3" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPrintTip((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#CEC5B6] bg-[#FAF7F2]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#4A433B] transition hover:border-[#9F2B2B]"
              >
                <Info className="h-3.5 w-3.5 text-[#9F2B2B]" />
                Print tip
              </button>

              {showPrintTip && (
                <div className="absolute top-10 right-0 z-40 w-72 rounded-xl border border-[#D4CCB8] bg-[#FAF7F2] p-3.5 text-xs text-[#453F38] shadow-xl">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-[#1F1C19]">Best real-world print</p>
                    <button type="button" onClick={() => setShowPrintTip(false)} aria-label="Close tip">
                      <X className="h-3.5 w-3.5 text-[#7A7166]" />
                    </button>
                  </div>
                  {printFormat === 'a4' ? (
                    <p className="mt-1.5 leading-relaxed">
                      Print at <strong>100% scale</strong> on <strong>180–250 GSM matte cardstock</strong>. Turn <strong>Background graphics ON</strong> and trim along the dashed lines.
                    </p>
                  ) : (
                    <p className="mt-1.5 leading-relaxed">
                      Click <strong>Download 4×6" PNG</strong> (1800×1200 px, 300 DPI) and print borderless on <strong>4×6 glossy or matte photo paper</strong> at any local photo shop. Cut straight down the center dashed line for two crisp keepsakes.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stage Canvas */}
          <div className="studio-scroll flex flex-1 flex-col items-center justify-start overflow-auto px-4 py-6 sm:px-8">
            {stageMode === 'ticket' ? (
              <div className="my-auto flex flex-col items-center gap-6">
                {activeStubs.map((stub, idx) => (
                  <div
                    key={stub.serialCode + '-' + idx}
                    ref={idx === 0 ? singleTicketRef : undefined}
                    onMouseMove={(e) => {
                      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      const px = (e.clientX - rect.left) / rect.width - 0.5;
                      const py = (e.clientY - rect.top) / rect.height - 0.5;
                      setTilt({ rx: -py * 4, ry: px * 5 });
                    }}
                    onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
                    style={{
                      transform:
                        idx === 0
                          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                          : undefined,
                      transition: tilt.rx === 0 && tilt.ry === 0 ? 'transform 320ms ease' : 'transform 80ms linear',
                    }}
                    className="ticket-elevation max-w-full origin-center overflow-hidden rounded-[2px]"
                  >
                    <TicketRenderer ticket={ticket} stub={stub} />
                  </div>
                ))}

                <p className="no-print text-center text-[11.5px] text-[#6B6359]">
                  {ticket.style === 'poster-cinema'
                    ? 'Exact 6" × 2" strip — two fit side-by-side on one 4×6" photo print.'
                    : 'Switch to Print Sheet to arrange on 4×6" photo paper or A4 cardstock.'}
                </p>
              </div>
            ) : (
              <div className="my-auto flex w-full flex-col items-center">
                <PrintSheet
                  items={sheetItems}
                  format={printFormat}
                  onFormatChange={setPrintFormat}
                  showCutMarks={showCutMarks}
                  onToggleCutMarks={() => setShowCutMarks((v) => !v)}
                  onDuplicateForSecondSlot={handleDuplicateForSecondSlot}
                  onPickSecondFromWallet={() => setWalletOpen(true)}
                  firstPageRef={firstPageRef}
                />
              </div>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-[#D6CEC0] bg-[#F5F1E9]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
            <button
              type="button"
              onClick={() => void handleSaveToWallet()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8BFB0] bg-white px-3.5 py-2 text-xs font-medium text-[#1F1C19] transition hover:border-[#9F2B2B] hover:text-[#9F2B2B]"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save to Wallet
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleDownloadPng()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8BFB0] bg-white px-3.5 py-2 text-xs font-medium text-[#1F1C19] transition hover:border-[#9F2B2B] hover:text-[#9F2B2B] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                {exporting
                  ? 'Exporting…'
                  : stageMode === 'sheet' && printFormat !== 'a4'
                  ? 'Download 4×6" PNG'
                  : 'Download PNG'}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9F2B2B] px-4 py-2 text-xs font-medium text-white shadow-2xs transition hover:bg-[#832222]"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Hidden/print-only fallback if user hits Cmd+P while still in Ticket View */}
      {stageMode === 'ticket' && (
        <div className="hidden print-only-root">
          <PrintSheet
            items={sheetItems}
            format={printFormat}
            onFormatChange={setPrintFormat}
            showCutMarks={showCutMarks}
            onToggleCutMarks={() => setShowCutMarks((v) => !v)}
          />
        </div>
      )}

      {/* Memory Wallet slide-over drawer */}
      <WalletDrawer
        open={walletOpen}
        tickets={wallet}
        selectedPrintIds={selectedPrintIds}
        onClose={() => setWalletOpen(false)}
        onEdit={(item) => {
          setTicket({ ...item, display: { ...item.display } });
          setBatchPrintActive(false);
          setExtraSlotTickets([]);
          setWalletOpen(false);
          setTab('details');
          setMobileView('preview');
        }}
        onDuplicate={handleDuplicateWallet}
        onDelete={handleDeleteWallet}
        onToggleSelectPrint={handleToggleSelectPrint}
        onBatchPrint={() => {
          setBatchPrintActive(true);
          setStageMode('sheet');
          setWalletOpen(false);
          setMobileView('preview');
        }}
        onImportJson={(json) => {
          const res = importWalletJson(json);
          setWallet(res.tickets);
          return res;
        }}
      />

      {/* Warm toast notification */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#3B3630]/15 bg-[#1F1C19] px-4 py-2 text-xs font-medium text-[#FAF7F2] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
