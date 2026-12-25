import type { ExpandedStub, StyleTheme, TicketData } from '../../types/ticket';
import { formatTicketDate } from '../../lib/tickets';
import { DeterministicBarcode, SeamNotches, TicketQrCode, sourceLabel } from '../TicketPrimitives';

export function ThermalReceipt({
  ticket,
  stub,
  theme,
}: {
  ticket: TicketData;
  stub: ExpandedStub;
  theme: StyleTheme;
}) {
  const attribution = ticket.display.showSource ? sourceLabel(ticket.source) : '';
  const codePayload = ticket.qrPayload || ticket.bookingId || stub.serialCode;
  const showQr = ticket.display.codeMode === 'qr' || ticket.display.codeMode === 'both';
  const showBarcode = ticket.display.codeMode === 'barcode' || ticket.display.codeMode === 'both';

  return (
    <div
      style={{
        width: '172mm',
        height: '72mm',
        backgroundColor: theme.paper,
        color: theme.ink,
        borderColor: theme.border,
      }}
      className="font-ticket-mono paper-grain relative flex overflow-hidden border select-none"
    >
      {/* Top & bottom subtle thermal strip accent */}
      <div className="flex w-[74%] flex-col justify-between px-5 py-3.5">
        {/* Top bar */}
        <div className="flex items-start justify-between border-b border-dashed pb-2" style={{ borderColor: theme.border }}>
          <div className="min-w-0">
            <p className="text-[7px] font-semibold tracking-[0.2em] uppercase" style={{ color: theme.accent }}>
              BOX OFFICE STUB • {ticket.city || 'INDIA'}
            </p>
            <p className="mt-0.5 truncate text-[9px] font-medium">
              {ticket.venue || 'Venue Name'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[6.2px] tracking-[0.14em] uppercase" style={{ color: theme.muted }}>
              TAX INVOICE / STUB
            </p>
            <p className="text-[8px] font-semibold">{stub.serialCode}</p>
          </div>
        </div>

        {/* Title block */}
        <div className="py-1.5">
          <h2 className="font-condensed line-clamp-1 text-[27px] font-bold tracking-[0.02em] uppercase leading-none">
            {ticket.title || 'UNTITLED SHOW'}
          </h2>
          <p className="mt-1 text-[7.5px] uppercase tracking-[0.12em]" style={{ color: theme.muted }}>
            {[ticket.language, ticket.format, ticket.certification].filter(Boolean).join('  /  ') || 'ADMIT ONE'}
          </p>
        </div>

        {/* Thermal crisp tabular grid */}
        <div
          className="grid grid-cols-4 gap-2 border-y border-dashed py-2"
          style={{ borderColor: theme.border }}
        >
          <div>
            <p className="text-[5.8px] uppercase tracking-[0.14em]" style={{ color: theme.muted }}>
              DATE
            </p>
            <p className="text-[8.8px] font-semibold">{formatTicketDate(ticket.date)}</p>
          </div>
          <div>
            <p className="text-[5.8px] uppercase tracking-[0.14em]" style={{ color: theme.muted }}>
              SHOW
            </p>
            <p className="text-[8.8px] font-semibold">{ticket.time || '—'}</p>
          </div>
          <div>
            <p className="text-[5.8px] uppercase tracking-[0.14em]" style={{ color: theme.muted }}>
              {ticket.hallLabel || 'SCREEN'}
            </p>
            <p className="text-[8.8px] font-semibold">{ticket.hallValue || '—'}</p>
          </div>
          <div>
            <p className="text-[5.8px] uppercase tracking-[0.14em]" style={{ color: theme.muted }}>
              {ticket.section || 'SEAT'}
            </p>
            <p className="truncate text-[9px] font-bold">{stub.seatLabel}</p>
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex items-end justify-between gap-2 pt-1.5">
          <div className="min-w-0">
            {ticket.display.showMemoryNote && ticket.memoryNote ? (
              <p className="truncate text-[7.5px] italic" style={{ color: theme.muted }}>
                NOTE: {ticket.memoryNote}
              </p>
            ) : (
              <p className="text-[6.2px] tracking-[0.12em] uppercase" style={{ color: theme.muted }}>
                RETAIN THIS STUB FOR MEMORIES
              </p>
            )}
          </div>
          {ticket.display.showPrice && stub.displayPrice && (
            <div className="shrink-0 text-right">
              <span className="text-[6px] uppercase tracking-[0.12em]" style={{ color: theme.muted }}>
                {stub.displayPriceLabel}:{' '}
              </span>
              <span className="text-[10px] font-bold">
                {ticket.currency || '₹'}
                {stub.displayPrice}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Perforated seam */}
      <div
        aria-hidden="true"
        style={{ borderLeft: `1.5px dashed ${theme.border}` }}
        className="my-2"
      />
      <SeamNotches leftPercent="74%" color="#F0ECE4" size={11} />

      {/* Right Box Office Stub */}
      <div className="flex w-[26%] flex-col justify-between px-3.5 py-3.5" style={{ backgroundColor: theme.bg }}>
        <div>
          <p className="text-[6px] tracking-[0.16em] uppercase" style={{ color: theme.muted }}>
            {stub.splitIndex && stub.splitTotal ? `PASS ${stub.splitIndex} OF ${stub.splitTotal}` : 'COUNTER STUB'}
          </p>
          <p className="font-condensed mt-1 text-[16px] font-bold uppercase leading-none">
            {stub.seatLabel}
          </p>
          <p className="mt-0.5 text-[7px]" style={{ color: theme.muted }}>
            {ticket.hallLabel}: {ticket.hallValue || '—'}
          </p>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {showQr && <TicketQrCode value={codePayload} dark={theme.ink} light={theme.paper} size={38} />}
          {showBarcode && (
            <DeterministicBarcode value={codePayload} color={theme.ink} height={24} className="h-[24px] w-full" />
          )}
          <p className="text-[7px] font-semibold tracking-[0.1em]">
            {ticket.bookingId || stub.serialCode}
          </p>
          {attribution && (
            <p className="text-center text-[5.2px] tracking-[0.08em] uppercase" style={{ color: theme.muted }}>
              {attribution}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
