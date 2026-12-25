import type { ExpandedStub, StyleTheme, TicketData } from '../../types/ticket';
import { formatTicketDate } from '../../lib/tickets';
import { DeterministicBarcode, SeamNotches, TicketQrCode, sourceLabel } from '../TicketPrimitives';

export function VintageCinema({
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
        backgroundColor: theme.bg,
        color: theme.ink,
      }}
      className="paper-grain relative flex overflow-hidden p-[7px] select-none"
    >
      {/* Inner double-ruled ornamental frame */}
      <div
        style={{
          borderColor: theme.border,
          backgroundColor: theme.paper,
        }}
        className="relative flex h-full w-full overflow-hidden border-[1.5px]"
      >
        <div
          aria-hidden="true"
          style={{ borderColor: theme.border }}
          className="pointer-events-none absolute inset-[3px] border border-opacity-40 opacity-50"
        />

        {/* Left Main Body */}
        <div className="relative flex w-[73%] flex-col justify-between px-5 py-3.5">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span
                style={{ backgroundColor: theme.accent, color: theme.paper }}
                className="font-ticket-mono rounded-[2px] px-1.5 py-0.5 text-[7px] font-semibold tracking-[0.18em] uppercase"
              >
                {ticket.category === 'concert' ? 'LIVE ADMIT' : ticket.category === 'event' ? 'ADMIT ONE' : 'CINEMA STUB'}
              </span>
              {ticket.certification && (
                <span
                  style={{ borderColor: theme.border, color: theme.muted }}
                  className="font-ticket-mono border px-1.5 py-[1px] text-[6.8px] font-medium tracking-[0.1em]"
                >
                  {ticket.certification}
                </span>
              )}
            </div>
            <span
              style={{ color: theme.muted }}
              className="font-ticket-mono text-[6.8px] tracking-[0.16em] uppercase"
            >
              NO. {stub.serialCode}
            </span>
          </div>

          {/* Center Title + optional small thumbnail inset */}
          <div className="my-auto flex items-center gap-3.5 py-1">
            {ticket.posterDataUrl && (
              <div
                style={{ borderColor: theme.border }}
                className="h-[34mm] w-[24mm] shrink-0 overflow-hidden border p-[2px]"
              >
                <img
                  src={ticket.posterDataUrl}
                  alt=""
                  className="h-full w-full object-cover sepia-[0.18]"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p
                style={{ color: theme.accent }}
                className="font-ticket-mono mb-0.5 truncate text-[7.2px] font-medium tracking-[0.14em] uppercase"
              >
                {[ticket.language, ticket.format, ticket.city].filter(Boolean).join('  •  ') || 'Keepsake Edition'}
              </p>
              <h2 className="font-editorial line-clamp-2 text-[29px] font-bold leading-[0.95] tracking-[-0.01em]">
                {ticket.title || 'Untitled Memory'}
              </h2>
              {ticket.subtitle && (
                <p style={{ color: theme.muted }} className="font-editorial mt-0.5 truncate text-[12px] italic">
                  {ticket.subtitle}
                </p>
              )}
              <p className="font-ticket-mono mt-1.5 truncate text-[7.6px] font-medium uppercase tracking-[0.06em]">
                {ticket.venue || 'Venue Name'}
              </p>
            </div>
          </div>

          {/* Bottom Metadata Grid + rubber stamp seal */}
          <div className="flex items-end justify-between gap-2 border-t pt-2" style={{ borderColor: `${theme.border}44` }}>
            <div className="flex gap-5">
              <div>
                <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.8px] tracking-[0.16em] uppercase">
                  Date
                </p>
                <p className="font-ticket-mono text-[8.5px] font-semibold">{formatTicketDate(ticket.date)}</p>
              </div>
              <div>
                <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.8px] tracking-[0.16em] uppercase">
                  Time
                </p>
                <p className="font-ticket-mono text-[8.5px] font-semibold">{ticket.time || '—'}</p>
              </div>
              <div>
                <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.8px] tracking-[0.16em] uppercase">
                  {ticket.hallLabel || 'Screen'}
                </p>
                <p className="font-ticket-mono text-[8.5px] font-semibold">{ticket.hallValue || '—'}</p>
              </div>
              <div>
                <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.8px] tracking-[0.16em] uppercase">
                  Seat
                </p>
                <p className="font-ticket-mono text-[8.5px] font-semibold">{stub.seatLabel}</p>
              </div>
            </div>

            {/* Subtle circular keepsake stamp */}
            <div
              style={{ borderColor: theme.accent, color: theme.accent }}
              className="pointer-events-none flex h-[34px] w-[34px] shrink-0 -rotate-12 flex-col items-center justify-center rounded-full border border-dashed text-center opacity-70"
            >
              <span className="font-condensed text-[6px] font-bold leading-none tracking-[0.12em]">ADMIT</span>
              <span className="font-editorial text-[8px] font-bold leading-none">One</span>
            </div>
          </div>

          {ticket.display.showMemoryNote && ticket.memoryNote && (
            <p
              style={{ color: theme.muted }}
              className="font-editorial mt-1 truncate text-[9px] italic"
            >
              “{ticket.memoryNote}”
            </p>
          )}
        </div>

        {/* Perforation Divider */}
        <div
          aria-hidden="true"
          style={{ borderLeft: `1.5px dashed ${theme.border}` }}
          className="relative my-2 opacity-70"
        />
        <SeamNotches leftPercent="73%" color="#F0ECE4" size={12} />

        {/* Right Tear-Off Stub */}
        <div className="flex w-[27%] flex-col justify-between px-3.5 py-3.5 text-center">
          <div>
            <p style={{ color: theme.muted }} className="font-ticket-mono text-[6px] tracking-[0.18em] uppercase">
              {stub.splitIndex && stub.splitTotal ? `STUB ${stub.splitIndex} OF ${stub.splitTotal}` : 'KEEPSAKE STUB'}
            </p>
            <p className="font-editorial mt-0.5 line-clamp-2 text-[14px] font-bold leading-tight">
              {ticket.title || 'Memory'}
            </p>
          </div>

          <div
            style={{ borderColor: theme.border }}
            className="my-1.5 border-y border-dashed py-1.5"
          >
            <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.5px] tracking-[0.16em] uppercase">
              {ticket.section || 'SEAT'}
            </p>
            <p className="font-condensed text-[16px] font-bold leading-tight tracking-[0.04em]" style={{ color: theme.accent }}>
              {stub.seatLabel}
            </p>
            {ticket.display.showPrice && stub.displayPrice && (
              <p className="font-ticket-mono mt-0.5 text-[7.5px] font-semibold">
                {stub.displayPriceLabel}: {ticket.currency || '₹'}
                {stub.displayPrice}
              </p>
            )}
          </div>

          <div className="flex flex-col items-center gap-1">
            {showQr && <TicketQrCode value={codePayload} dark={theme.ink} light={theme.paper} size={34} />}
            {showBarcode && (
              <DeterministicBarcode value={codePayload} color={theme.ink} height={18} className="h-[18px] w-full" />
            )}
            <p className="font-ticket-mono text-[6.8px] font-semibold tracking-[0.1em]">
              {ticket.bookingId || stub.serialCode}
            </p>
            {attribution && (
              <p style={{ color: theme.muted }} className="font-ticket-mono text-[5.2px] tracking-[0.08em] uppercase">
                {attribution}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
