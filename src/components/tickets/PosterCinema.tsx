import type { ExpandedStub, StyleTheme, TicketData, TitleFontId } from '../../types/ticket';
import { darkenHex, hexToRgba } from '../../lib/color';
import { formatTicketDate } from '../../lib/tickets';
import { DeterministicBarcode, SeamNotches, TicketQrCode, sourceLabel } from '../TicketPrimitives';

const TITLE_FONT_CLASS: Record<TitleFontId, string> = {
  script: 'font-script text-[36px] leading-[0.95] tracking-normal',
  serif: 'font-editorial text-[31px] font-semibold italic leading-[0.92] tracking-[-0.01em]',
  condensed: 'font-condensed text-[28px] font-bold uppercase leading-[0.92] tracking-[0.04em]',
  grotesk: 'font-grotesk text-[25px] font-bold leading-[0.96] tracking-[-0.03em]',
};

/**
 * Viral 6" x 2" (152.4 x 50.8mm) full-bleed photo-print cinema keepsake strip.
 * Two fit edge-to-edge on one standard 4" x 6" photo print.
 */
export function PosterCinema({
  ticket,
  stub,
  theme,
}: {
  ticket: TicketData;
  stub: ExpandedStub;
  theme: StyleTheme;
}) {
  const tint = ticket.useAutoTint && ticket.posterTint ? ticket.posterTint : theme.bg;
  const deepTint = darkenHex(tint, 0.56);
  const titleClass = TITLE_FONT_CLASS[ticket.titleFont ?? 'script'];
  const hallText = ticket.hallValue ? `${ticket.hallLabel || 'SCREEN'} ${ticket.hallValue}` : ticket.format || '';
  const topLine = [ticket.venue || 'Venue Name', hallText, `SEAT ${stub.seatLabel}`]
    .filter(Boolean)
    .join('  •  ');

  const dividerLabel =
    ticket.category === 'cinema'
      ? `RATING: ${ticket.certification || 'U/A'}`
      : ticket.category === 'concert'
      ? `${ticket.hallLabel || 'GATE'}: ${ticket.hallValue || ticket.section || 'GA'}`
      : `${ticket.hallLabel || 'STAND'}: ${ticket.hallValue || ticket.certification || 'LIVE'}`;

  const attribution = ticket.display.showSource ? sourceLabel(ticket.source) : '';
  const codePayload = ticket.qrPayload || ticket.bookingId || stub.serialCode;
  const showQr = ticket.display.codeMode === 'qr' || ticket.display.codeMode === 'both';
  const showBarcode = ticket.display.codeMode === 'barcode' || ticket.display.codeMode === 'both';

  const imgStyle = {
    transform: `scale(${ticket.posterZoom || 1}) translate(${ticket.posterOffsetX || 0}%, ${ticket.posterOffsetY || 0}%)`,
    transformOrigin: 'center center',
  };

  return (
    <div
      style={{
        width: '152.4mm',
        height: '50.8mm',
        backgroundColor: deepTint,
        color: '#FAF6F0',
      }}
      className="relative flex overflow-hidden select-none"
    >
      {/* Full-bleed poster backdrop spanning BOTH body & right tear-off stub */}
      {ticket.posterDataUrl ? (
        <img
          src={ticket.posterDataUrl}
          alt=""
          style={imgStyle}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at 64% 40%, ${hexToRgba('#F6DEC0', 0.24)}, transparent 52%), linear-gradient(125deg, ${deepTint} 0%, ${tint} 52%, ${darkenHex(tint, 0.72)} 100%)`,
          }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      {/* Atmospheric vignette wash */}
      <div
        aria-hidden="true"
        style={{
          background: `linear-gradient(90deg, ${hexToRgba(deepTint, 0.88)} 0%, ${hexToRgba(tint, 0.42)} 28%, ${hexToRgba(deepTint, 0.14)} 58%, ${hexToRgba(deepTint, 0.72)} 100%)`,
        }}
        className="pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        style={{
          background: `linear-gradient(180deg, ${hexToRgba(deepTint, 0.62)} 0%, transparent 32%, transparent 64%, ${hexToRgba(deepTint, 0.78)} 100%)`,
        }}
        className="pointer-events-none absolute inset-0"
      />
      <div aria-hidden="true" className="paper-grain pointer-events-none absolute inset-0 opacity-60" />

      {/* Main Left Body (~76.5% width) */}
      <div className="relative z-10 flex h-full w-[76.5%] items-stretch">
        {/* Left vertical ADMIT ONE micro-rail */}
        <div
          style={{
            borderRight: `1px solid ${hexToRgba('#FAF6F0', 0.22)}`,
            backgroundColor: hexToRgba(deepTint, 0.46),
          }}
          className="flex w-[16px] shrink-0 items-center justify-center"
        >
          <span
            style={{ writingMode: 'vertical-rl' }}
            className="font-ticket-mono rotate-180 text-[6.2px] font-medium tracking-[0.26em] text-[#FAF6F0]/80 uppercase"
          >
            ADMIT ONE
          </span>
        </div>

        {/* Artwork canvas + overlaid editorial typography */}
        <div className="relative flex flex-1 flex-col justify-between px-3 py-2">
          {/* Top metadata line */}
          <div className="flex items-center justify-between gap-2">
            <p className="font-ticket-mono truncate text-[6.8px] font-medium tracking-[0.14em] text-[#FAF6F0]/90 uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
              {topLine}
            </p>
            {stub.splitIndex && stub.splitTotal && (
              <span className="font-ticket-mono shrink-0 rounded-[2px] border border-[#FAF6F0]/40 bg-black/25 px-1 py-[1px] text-[5.8px] tracking-[0.12em] text-[#FAF6F0]">
                {stub.splitIndex} OF {stub.splitTotal}
              </span>
            )}
          </div>

          {/* Center-left sweeping movie/event title */}
          <div className="my-auto max-w-[82%] pt-1">
            {ticket.subtitle && (
              <p className="font-ticket-mono mb-0.5 truncate text-[6px] tracking-[0.18em] text-[#FAF6F0]/80 uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.75)]">
                {ticket.subtitle}
              </p>
            )}
            <h2
              data-testid="poster-title"
              style={{ textShadow: '0 2px 14px rgba(10, 6, 10, 0.72), 0 1px 3px rgba(0,0,0,0.65)' }}
              className={`${titleClass} line-clamp-2 text-[#FFFDF9]`}
            >
              {ticket.title || 'Untitled Memory'}
            </h2>
          </div>

          {/* Footer: optional personal memory note + source attribution */}
          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              {ticket.display.showMemoryNote && ticket.memoryNote ? (
                <p className="font-editorial truncate text-[8.8px] italic text-[#FAF6F0]/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                  “{ticket.memoryNote}”
                </p>
              ) : (
                <span className="font-ticket-mono text-[5.8px] tracking-[0.14em] text-[#FAF6F0]/70 uppercase">
                  {[ticket.language, ticket.format].filter(Boolean).join(' • ')}
                </span>
              )}
            </div>
            {attribution && (
              <span className="font-ticket-mono shrink-0 text-[5.4px] tracking-[0.1em] text-[#FAF6F0]/68 uppercase">
                {attribution}
              </span>
            )}
          </div>
        </div>

        {/* Iconic vertical rotated RATING / GATE bar */}
        <div
          style={{
            backgroundColor: hexToRgba(deepTint, 0.42),
            borderLeft: `1px solid ${hexToRgba('#FAF6F0', 0.16)}`,
          }}
          className="flex w-[22px] shrink-0 items-center justify-center"
        >
          <span
            style={{ writingMode: 'vertical-rl' }}
            className="font-condensed rotate-180 whitespace-nowrap text-[9.5px] font-medium tracking-[0.18em] text-[#FFFDF9]/92 uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
          >
            {dividerLabel}
          </span>
        </div>
      </div>

      {/* Perforated tear-off seam */}
      <div
        aria-hidden="true"
        style={{
          left: '76.5%',
          borderLeft: `1px dashed ${hexToRgba('#FAF6F0', 0.48)}`,
        }}
        className="pointer-events-none absolute top-0 bottom-0 z-20"
      />
      <SeamNotches leftPercent="76.5%" color="#F0ECE4" size={8} />

      {/* Right translucent frosted tear-off stub (~23.5% width) */}
      <div
        style={{
          backgroundColor: hexToRgba('#F6F0E8', 0.24),
          backdropFilter: 'blur(2.5px)',
          WebkitBackdropFilter: 'blur(2.5px)',
        }}
        className="relative z-10 flex h-full w-[23.5%] flex-col justify-between px-2.5 py-2 text-[#FFFDF9]"
      >
        <div className="space-y-1.5">
          {ticket.display.showPrice && stub.displayPrice && (
            <div>
              <p className="font-ticket-mono text-[5.2px] tracking-[0.15em] text-[#FFFDF9]/78 uppercase">
                {stub.displayPriceLabel}
              </p>
              <p className="font-ticket-mono text-[9.5px] font-semibold leading-tight tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
                {ticket.currency || '₹'}
                {stub.displayPrice}
              </p>
            </div>
          )}

          <div>
            <p className="font-ticket-mono text-[5.2px] tracking-[0.15em] text-[#FFFDF9]/78 uppercase">
              DATE ISSUED
            </p>
            <p className="font-ticket-mono text-[7.8px] font-medium leading-tight">
              {formatTicketDate(ticket.date)}
            </p>
            {ticket.time && (
              <p className="font-ticket-mono text-[6.8px] text-[#FFFDF9]/85">{ticket.time}</p>
            )}
          </div>

          <div>
            <p className="font-ticket-mono text-[5.2px] tracking-[0.15em] text-[#FFFDF9]/78 uppercase">
              {ticket.section ? ticket.section : 'ADMISSION'}
            </p>
            <p className="font-ticket-mono truncate text-[7.8px] font-semibold leading-tight">
              {stub.seatLabel}
            </p>
          </div>
        </div>

        <div className="space-y-1">
          {showQr && (
            <div className="flex items-center gap-1.5">
              <div className="rounded-[2px] bg-[#FAF6F0]/95 p-[2px]">
                <TicketQrCode value={codePayload} dark={deepTint} light="#FAF6F0" size={26} />
              </div>
              <div className="min-w-0">
                <p className="font-ticket-mono text-[4.8px] tracking-[0.14em] text-[#FFFDF9]/75 uppercase">
                  ORDER ID
                </p>
                <p className="font-ticket-mono truncate text-[6.4px] font-semibold">
                  {ticket.bookingId || stub.serialCode}
                </p>
              </div>
            </div>
          )}
          {!showQr && (
            <div>
              <p className="font-ticket-mono text-[4.8px] tracking-[0.14em] text-[#FFFDF9]/75 uppercase">
                ORDER ID
              </p>
              <p className="font-ticket-mono truncate text-[6.8px] font-semibold">
                {ticket.bookingId || stub.serialCode}
              </p>
            </div>
          )}
          {showBarcode && (
            <div className="rounded-[1px] bg-[#FAF6F0]/88 px-1 py-[2px]">
              <DeterministicBarcode value={codePayload} color={deepTint} height={11} className="h-[11px] w-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
