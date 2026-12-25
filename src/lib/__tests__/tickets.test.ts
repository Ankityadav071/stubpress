import { describe, it, expect } from 'vitest';
import {
  MAX_SPLIT_STUBS,
  expandTicketStubs,
  getSheetCapacity,
  paginateStubs,
  formatTicketDate,
} from '../tickets';
import { DEMO_TICKETS } from '../../data/presets';
import type { TicketData } from '../../types/ticket';

function makeTicket(overrides: Partial<TicketData> = {}): TicketData {
  return {
    ...DEMO_TICKETS[0],
    ...overrides,
    display: {
      ...DEMO_TICKETS[0].display,
      ...(overrides.display ?? {}),
    },
  };
}

describe('expandTicketStubs', () => {
  it('keeps a single combined stub when splitSeats is false', () => {
    const t = makeTicket({ seats: ['F11', 'F12'], quantity: 2, display: { ...DEMO_TICKETS[0].display, splitSeats: false } });
    const stubs = expandTicketStubs(t);
    expect(stubs).toHaveLength(1);
    expect(stubs[0].splitIndex).toBeUndefined();
    expect(stubs[0].seatLabel).toBe('F11, F12');
    expect(stubs[0].displayPrice).toBe('1,346.40');
  });

  it('splits assigned seats into numbered stubs and uses pricePerTicket when present', () => {
    const t = makeTicket({
      seats: ['F11', 'F12', 'F13'],
      quantity: 3,
      pricePerTicket: '450.00',
      totalPrice: '1,490.00',
      display: { ...DEMO_TICKETS[0].display, splitSeats: true },
    });
    const stubs = expandTicketStubs(t);
    expect(stubs).toHaveLength(3);
    expect(stubs.map((s) => `${s.splitIndex} OF ${s.splitTotal}`)).toEqual(['1 OF 3', '2 OF 3', '3 OF 3']);
    expect(stubs.map((s) => s.seatLabel)).toEqual(['F11', 'F12', 'F13']);
    expect(stubs[0].displayPrice).toBe('450.00');
    expect(stubs[0].displayPriceLabel).toBe('TICKET PRICE');
  });

  it('splits multi-quantity unnumbered GA passes and labels total price honestly as TOTAL (N)', () => {
    const t = makeTicket({
      seats: ['GA Standing'],
      quantity: 3,
      pricePerTicket: '',
      totalPrice: '4,500.00',
      display: { ...DEMO_TICKETS[0].display, splitSeats: true },
    });
    const stubs = expandTicketStubs(t);
    expect(stubs).toHaveLength(3);
    expect(stubs[0].seatLabel).toBe('GA Standing');
    expect(stubs[1].splitIndex).toBe(2);
    expect(stubs[2].splitTotal).toBe(3);
    expect(stubs[0].displayPrice).toBe('4,500.00');
    expect(stubs[0].displayPriceLabel).toBe('TOTAL (3)');
  });

  it('caps split stubs at MAX_SPLIT_STUBS (20)', () => {
    const t = makeTicket({
      seats: ['GA'],
      quantity: 35,
      display: { ...DEMO_TICKETS[0].display, splitSeats: true },
    });
    expect(expandTicketStubs(t)).toHaveLength(MAX_SPLIT_STUBS);
  });
});

describe('sheet pagination math', () => {
  it('returns exact physical slot capacities for 4x6 and A4 sheets', () => {
    expect(getSheetCapacity('4x6-2up', 'poster-cinema')).toBe(2);
    expect(getSheetCapacity('4x6-1up', 'poster-cinema')).toBe(1);
    expect(getSheetCapacity('a4', 'poster-cinema')).toBe(4);
    expect(getSheetCapacity('a4', 'vintage-cinema')).toBe(3);
    expect(getSheetCapacity('a4', 'concert-pass')).toBe(3);
  });

  it('paginates poster-cinema stubs into 4/page on A4 and 2/page on 4x6-2up', () => {
    const t = makeTicket({
      style: 'poster-cinema',
      seats: ['A1', 'A2', 'A3', 'A4', 'A5'],
      quantity: 5,
      display: { ...DEMO_TICKETS[0].display, splitSeats: true },
    });
    const stubs = expandTicketStubs(t).map((stub) => ({ stub, style: t.style }));
    expect(paginateStubs(stubs, 'a4').map((p) => p.length)).toEqual([4, 1]);
    expect(paginateStubs(stubs, '4x6-2up').map((p) => p.length)).toEqual([2, 2, 1]);
    expect(paginateStubs(stubs, '4x6-1up').map((p) => p.length)).toEqual([1, 1, 1, 1, 1]);
  });

  it('drops A4 page capacity to 3 when any item on the page is taller than poster-cinema', () => {
    const stub = expandTicketStubs(makeTicket())[0];
    const mixed = [
      { stub, style: 'poster-cinema' as const },
      { stub, style: 'vintage-cinema' as const },
      { stub, style: 'poster-cinema' as const },
      { stub, style: 'poster-cinema' as const },
    ];
    expect(paginateStubs(mixed, 'a4').map((p) => p.length)).toEqual([3, 1]);
  });

  it('formats ISO ticket dates warmly', () => {
    expect(formatTicketDate('2026-02-14')).toBe('14 Feb 2026');
    expect(formatTicketDate('Legacy Night 2019')).toBe('Legacy Night 2019');
  });
});
