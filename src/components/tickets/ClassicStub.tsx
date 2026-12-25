import type { ExpandedStub, StyleTheme, TicketData } from '../../types/ticket';
import { formatTicketDate } from '../../lib/tickets';
import { DeterministicBarcode, SeamNotches, TicketQrCode, sourceLabel } from '../TicketPrimitives';

export function ClassicStub({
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
      className="paper-grain relative flex overflow-hidden border select-none"
    >
      {/* Clean editorial colored edge tab */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: theme.accent }}
        className="h-full w-[5px] shrink-0"
      />

      {/* Main Content */}
      <div className="flex w-[74%] flex-col justify-between px-6 py-4">
        <div className="flex items-center justify-between gap-2">
          <span
            style={{ color: theme.accent }}
            className="font-ticket-mono text-[6.8px] font-semibold tracking-[0.18em] uppercase"
          >
            {ticket.category === 'concert' ? 'CONCERT' : ticket.category === 'event' ? 'LIVE EVENT' : 'CINEMA'}
            {ticket.city ? `  —  ${ticket.city}` : ''}
          </span>
          {attribution && (
            <span style={{ color: theme.muted }} className="font-ticket-mono text-[6px] tracking-[0.1em] uppercase">
              {attribution}
            </span>
          )}
        </div>

        <div className="my-auto flex items-center gap-4 py-1">
          {ticket.posterDataUrl && (
            <div className="h-[31mm] w-[22mm] shrink-0 overflow-hidden rounded-[2px] border" style={{ borderColor: theme.border }}>
              <img src={ticket.posterDataUrl} alt="" className="h-full w-full object-cover" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="font-editorial line-clamp-2 text-[30px] font-semibold leading-[0.96] tracking-[-0.01em]">
              {ticket.title || 'Untitled Memory'}
            </h2>
            {ticket.subtitle && (
              <p style={{ color: theme.muted }} className="font-grotesk mt-0.5 truncate text-[10px]">
                {ticket.subtitle}
              </p>
            )}
            <p className="font-grotesk mt-1.5 truncate text-[9.5px] font-medium">
              {ticket.venue || 'Venue Name'}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 border-t pt-2.5" style={{ borderColor: theme.border }}>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.5px] uppercase tracking-[0.16em]">Date</p>
              <p className="font-ticket-mono text-[8.2px] font-medium">{formatTicketDate(ticket.date)}</p>
            </div>
            <div>
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.5px] uppercase tracking-[0.16em]">Time</p>
              <p className="font-ticket-mono text-[8.2px] font-medium">{ticket.time || '—'}</p>
            </div>
            <div>
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.5px] uppercase tracking-[0.16em]">
                {ticket.hallLabel || 'Screen'}
              </p>
              <p className="font-ticket-mono text-[8.2px] font-medium">{ticket.hallValue || '—'}</p>
            </div>
            <div>
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.5px] uppercase tracking-[0.16em]">Seat</p>
              <p className="font-ticket-mono truncate text-[8.2px] font-semibold">{stub.seatLabel}</p>
            </div>
          </div>

          {ticket.display.showMemoryNote && ticket.memoryNote && (
            <p style={{ color: theme.muted }} className="font-editorial truncate text-[9.5px] italic">
              “{ticket.memoryNote}”
            </p>
          )}
        </div>
      </div>

      {/* Hairline perforation */}
      <div
        aria-hidden="true"
        style={{ borderLeft: `1px dashed ${theme.border}` }}
        className="my-2.5"
      />
      <SeamNotches leftPercent="calc(74% + 5px)" color="#F0ECE4" size={11} />

      {/* Right Archival Stub */}
      <div
        style={{ backgroundColor: theme.bg }}
        className="flex flex-1 flex-col justify-between px-4 py-4"
      >
        <div>
          <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.8px] tracking-[0.16em] uppercase">
            {stub.splitIndex && stub.splitTotal ? `${stub.splitIndex} OF ${stub.splitTotal}` : 'ARCHIVE COPY'}
          </p>
          <p className="font-ticket-mono mt-1 text-[11px] font-semibold" style={{ color: theme.accent }}>
            {ticket.bookingId || stub.serialCode}
          </p>
          {ticket.display.showPrice && stub.displayPrice && (
            <div className="mt-2">
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.4px] uppercase tracking-[0.14em]">
                {stub.displayPriceLabel}
              </p>
              <p className="font-ticket-mono text-[9.5px] font-semibold">
                {ticket.currency || '₹'}
                {stub.displayPrice}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-start gap-1.5">
          {showQr && <TicketQrCode value={codePayload} dark={theme.ink} light={theme.paper} size={38} />}
          {showBarcode && (
            <DeterministicBarcode value={codePayload} color={theme.ink} height={18} className="h-[18px] w-full" />
          )}
          <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.4px] tracking-[0.14em] uppercase">
            {[ticket.language, ticket.format].filter(Boolean).join(' • ') || 'ADMIT ONE'}
          </p>
        </div>
      </div>
    </div>
  );
}
