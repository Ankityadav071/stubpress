import type { ExpandedStub, StyleTheme, TicketData } from '../../types/ticket';
import { hexToRgba } from '../../lib/color';
import { formatTicketDate } from '../../lib/tickets';
import { DeterministicBarcode, SeamNotches, TicketQrCode, sourceLabel } from '../TicketPrimitives';

export function ConcertPass({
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
        width: '178mm',
        height: '76mm',
        backgroundColor: theme.bg,
        color: theme.ink,
        borderColor: theme.border,
      }}
      className="relative flex overflow-hidden border select-none"
    >
      {/* Faded atmospheric poster backdrop */}
      {ticket.posterDataUrl && (
        <img
          src={ticket.posterDataUrl}
          alt=""
          style={{
            transform: `scale(${ticket.posterZoom || 1}) translate(${ticket.posterOffsetX || 0}%, ${ticket.posterOffsetY || 0}%)`,
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
      )}
      <div
        aria-hidden="true"
        style={{
          background: `linear-gradient(100deg, ${hexToRgba(theme.bg, 0.94)} 0%, ${hexToRgba(theme.bg, 0.72)} 55%, ${hexToRgba(theme.paper, 0.96)} 78%)`,
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Print-safe foil shimmer accent strip on far left */}
      <div
        aria-hidden="true"
        style={{
          background: `linear-gradient(180deg, ${theme.accent} 0%, #F7E5B8 48%, ${theme.accent} 100%)`,
        }}
        className="relative z-10 h-full w-[6px] shrink-0"
      />

      {/* Main Pass Body */}
      <div className="relative z-10 flex w-[73%] flex-col justify-between px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              style={{ borderColor: theme.accent, color: theme.accent }}
              className="font-ticket-mono rounded-full border px-2 py-0.5 text-[6.6px] font-semibold tracking-[0.18em] uppercase"
            >
              {ticket.format || (ticket.category === 'concert' ? 'LIVE PASS' : 'COLLECTOR PASS')}
            </span>
            <span style={{ color: theme.muted }} className="font-ticket-mono text-[6.6px] tracking-[0.14em] uppercase">
              {ticket.city || 'TOUR'}
            </span>
          </div>
          <span style={{ color: theme.muted }} className="font-ticket-mono text-[6.8px] tracking-[0.16em]">
            {stub.splitIndex && stub.splitTotal
              ? `NO. ${String(stub.splitIndex).padStart(2, '0')} / ${String(stub.splitTotal).padStart(2, '0')}`
              : `NO. ${stub.serialCode}`}
          </span>
        </div>

        <div className="my-auto py-1">
          {ticket.subtitle && (
            <p
              style={{ color: theme.accent }}
              className="font-grotesk mb-1 truncate text-[10.5px] font-semibold tracking-[0.06em] uppercase"
            >
              {ticket.subtitle}
            </p>
          )}
          <h2 className="font-grotesk line-clamp-2 text-[29px] font-bold leading-[0.95] tracking-[-0.03em]">
            {ticket.title || 'Live Night Memory'}
          </h2>
          <p style={{ color: theme.muted }} className="font-ticket-mono mt-1.5 truncate text-[7.8px] uppercase tracking-[0.08em]">
            {ticket.venue || 'Stadium / Arena'}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3">
          <div className="flex gap-2.5">
            <div style={{ backgroundColor: hexToRgba(theme.paper, 0.9), borderColor: theme.border }} className="rounded-[4px] border px-2.5 py-1">
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.4px] uppercase tracking-[0.16em]">
                Date
              </p>
              <p className="font-ticket-mono text-[8.2px] font-semibold">{formatTicketDate(ticket.date)}</p>
            </div>
            <div style={{ backgroundColor: hexToRgba(theme.paper, 0.9), borderColor: theme.border }} className="rounded-[4px] border px-2.5 py-1">
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.4px] uppercase tracking-[0.16em]">
                Time
              </p>
              <p className="font-ticket-mono text-[8.2px] font-semibold">{ticket.time || '—'}</p>
            </div>
            <div style={{ backgroundColor: hexToRgba(theme.paper, 0.9), borderColor: theme.border }} className="rounded-[4px] border px-2.5 py-1">
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.4px] uppercase tracking-[0.16em]">
                {ticket.hallLabel || 'Gate'}
              </p>
              <p className="font-ticket-mono text-[8.2px] font-semibold">{ticket.hallValue || '—'}</p>
            </div>
          </div>

          {ticket.display.showMemoryNote && ticket.memoryNote && (
            <p style={{ color: theme.muted }} className="font-editorial max-w-[155px] truncate text-[9.5px] italic">
              “{ticket.memoryNote}”
            </p>
          )}
        </div>
      </div>

      {/* Perforation */}
      <div
        aria-hidden="true"
        style={{ borderLeft: `1.5px dashed ${hexToRgba(theme.accent, 0.65)}` }}
        className="relative z-20 my-2.5"
      />
      <SeamNotches leftPercent="calc(73% + 6px)" color="#F0ECE4" size={12} />

      {/* Right Stub */}
      <div
        style={{ backgroundColor: theme.paper }}
        className="relative z-10 flex flex-1 flex-col justify-between px-3.5 py-4 text-center"
      >
        <div>
          <p style={{ color: theme.accent }} className="font-ticket-mono text-[6px] font-semibold tracking-[0.18em] uppercase">
            {ticket.section || 'ACCESS'}
          </p>
          <p className="font-grotesk mt-0.5 truncate text-[15px] font-bold leading-tight">
            {stub.seatLabel}
          </p>
          {ticket.display.showPrice && stub.displayPrice && (
            <p style={{ color: theme.muted }} className="font-ticket-mono mt-1 text-[7px]">
              {stub.displayPriceLabel}: {ticket.currency || '₹'}
              {stub.displayPrice}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1.5">
          {showQr && (
            <div className="rounded-[4px] bg-[#FAF7F2] p-1">
              <TicketQrCode value={codePayload} dark={theme.bg} light="#FAF7F2" size={40} />
            </div>
          )}
          {showBarcode && (
            <DeterministicBarcode value={codePayload} color={theme.ink} height={15} className="h-[15px] w-full opacity-90" />
          )}
          <p className="font-ticket-mono text-[6.8px] font-semibold tracking-[0.12em]">
            {ticket.bookingId || stub.serialCode}
          </p>
          {attribution && (
            <p style={{ color: theme.ink }} className="font-ticket-mono text-[5.3px] tracking-[0.08em] opacity-75 uppercase">
              {attribution}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
