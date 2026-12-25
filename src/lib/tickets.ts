import { STYLE_META } from '../data/presets';
import type { ExpandedStub, PrintFormat, TicketData, TicketStyleId } from '../types/ticket';

export const MAX_SPLIT_STUBS = 20;

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getStyleDimensions(style: TicketStyleId): { widthMm: number; heightMm: number } {
  const meta = STYLE_META.find((m) => m.id === style) ?? STYLE_META[0];
  return { widthMm: meta.widthMm, heightMm: meta.heightMm };
}

export function formatSeatSummary(seats: string[], quantity: number): string {
  const clean = seats.map((s) => s.trim()).filter(Boolean);
  if (clean.length === 0) {
    return quantity > 1 ? `${quantity} Tickets` : 'General';
  }
  if (clean.length === 1 && quantity > 1) {
    return `${clean[0]} × ${quantity}`;
  }
  return clean.join(', ');
}

export function formatTicketDate(dateStr: string): string {
  const trimmed = dateStr.trim();
  if (!trimmed) return 'Date TBA';
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const year = iso[1];
    const monthIdx = parseInt(iso[2], 10) - 1;
    const day = iso[3];
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${day} ${SHORT_MONTHS[monthIdx]} ${year}`;
    }
  }
  return trimmed;
}

export function expandTicketStubs(ticket: TicketData): ExpandedStub[] {
  const cleanSeats = ticket.seats.map((s) => s.trim()).filter(Boolean);
  const effectiveCount = Math.min(
    MAX_SPLIT_STUBS,
    Math.max(1, cleanSeats.length, ticket.quantity || 1)
  );
  const baseSerial = (ticket.bookingId || 'STUB').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8) || 'STUB';

  if (!ticket.display.splitSeats || effectiveCount <= 1) {
    const hasTotal = Boolean(ticket.totalPrice?.trim());
    const price = hasTotal ? ticket.totalPrice.trim() : ticket.pricePerTicket.trim();
    return [
      {
        seatLabel: formatSeatSummary(cleanSeats, ticket.quantity || 1),
        displayPrice: price,
        displayPriceLabel: effectiveCount > 1 && hasTotal ? `TOTAL (${effectiveCount})` : 'TICKET PRICE',
        serialCode: baseSerial,
      },
    ];
  }

  const perTicket = ticket.pricePerTicket.trim();
  const total = ticket.totalPrice.trim();
  const usePerTicket = Boolean(perTicket);
  const displayPrice = usePerTicket ? perTicket : total;
  const displayPriceLabel = usePerTicket ? 'TICKET PRICE' : `TOTAL (${effectiveCount})`;

  const stubs: ExpandedStub[] = [];
  for (let i = 0; i < effectiveCount; i++) {
    const seatLabel =
      cleanSeats.length === effectiveCount
        ? cleanSeats[i]
        : cleanSeats.length > 0
        ? cleanSeats[i % cleanSeats.length]
        : `Guest ${i + 1}`;

    stubs.push({
      seatLabel,
      splitIndex: i + 1,
      splitTotal: effectiveCount,
      displayPrice,
      displayPriceLabel,
      serialCode: `${baseSerial}-${String(i + 1).padStart(2, '0')}`,
    });
  }
  return stubs;
}

export function getSheetCapacity(format: PrintFormat, style: TicketStyleId): number {
  if (format === '4x6-1up') return 1;
  if (format === '4x6-2up') return 2;
  const dims = getStyleDimensions(style);
  return dims.heightMm <= 52 ? 4 : 3;
}

export function paginateStubs<T extends { style: TicketStyleId }>(
  items: T[],
  format: PrintFormat
): T[][] {
  if (items.length === 0) return [];
  if (format === '4x6-1up') return items.map((item) => [item]);
  if (format === '4x6-2up') {
    const pages: T[][] = [];
    for (let i = 0; i < items.length; i += 2) {
      pages.push(items.slice(i, i + 2));
    }
    return pages;
  }

  // A4 portrait: 4 strips/page if all items on page are compact (<=52mm tall), else 3 stubs/page
  const pages: T[][] = [];
  let cursor = 0;
  while (cursor < items.length) {
    const candidate4 = items.slice(cursor, cursor + 4);
    const fitsFour = candidate4.every((item) => getStyleDimensions(item.style).heightMm <= 52);
    const take = fitsFour ? 4 : 3;
    pages.push(items.slice(cursor, cursor + take));
    cursor += take;
  }
  return pages;
}
