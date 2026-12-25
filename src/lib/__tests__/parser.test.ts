import { describe, it, expect } from 'vitest';
import { expandSeatTokens, parseTicketText } from '../parser';

describe('expandSeatTokens', () => {
  it('expands simple ASCII ranges', () => {
    expect(expandSeatTokens('F10-F14')).toEqual(['F10', 'F11', 'F12', 'F13', 'F14']);
  });

  it('expands en-dash ranges and caps output at 20 stubs', () => {
    const out = expandSeatTokens('A1–A30');
    expect(out).toHaveLength(20);
    expect(out[0]).toBe('A1');
    expect(out[19]).toBe('A20');
  });

  it('preserves zero padding on seat numbers', () => {
    expect(expandSeatTokens('A01-A03')).toEqual(['A01', 'A02', 'A03']);
  });

  it('splits comma-separated mixed seat lists and preserves general admission labels', () => {
    expect(expandSeatTokens('B1, B2, B4')).toEqual(['B1', 'B2', 'B4']);
    expect(expandSeatTokens('GA Standing')).toEqual(['GA Standing']);
    expect(expandSeatTokens('')).toEqual([]);
  });
});

describe('parseTicketText', () => {
  it('parses a BookMyShow cinema confirmation', () => {
    const sample = `
BookMyShow - Booking Confirmed
Interstellar (U/A 13+)
English • IMAX 2D
PVR: Icon, Lower Parel, Mumbai
Sat, 24 Jan 2026 | 07:30 PM
SCREEN 3
GOLD - F11, F12
Booking ID: WMX9K2P
Amount Paid: ₹1,140.00
`;
    const res = parseTicketText(sample);
    expect(res.detectedSource).toBe('bookmyshow');
    expect(res.detectedCategory).toBe('cinema');
    expect(res.patch.title).toContain('Interstellar');
    expect(res.patch.venue).toContain('PVR');
    expect(res.patch.city).toBe('Mumbai');
    expect(res.patch.hallValue).toBe('3');
    expect(res.patch.date).toBe('2026-01-24');
    expect(res.patch.time).toBe('07:30 PM');
    expect(res.patch.language).toBe('English');
    expect(res.patch.format).toBe('IMAX 2D');
    expect(res.patch.certification).toBe('U/A 13+');
    expect(res.patch.section).toBe('GOLD');
    expect(res.patch.seats).toEqual(['F11', 'F12']);
    expect(res.patch.quantity).toBe(2);
    expect(res.patch.bookingId).toBe('WMX9K2P');
    expect(res.patch.totalPrice).toBe('1,140.00');
    expect(res.confidence).toBe('high');
  });

  it('parses a District concert confirmation', () => {
    const sample = `
Booked on district.in
Music of the Spheres World Tour
DY Patil Stadium, Navi Mumbai
Sun, 19 Jan 2026 • 19:00
Gate 4
Zone: GA Standing
Qty: 3
Order ID: DIS-849201
Total Rs. 4,500
`;
    const res = parseTicketText(sample);
    expect(res.detectedSource).toBe('district');
    expect(res.detectedCategory).toBe('concert');
    expect(res.patch.title).toContain('Music of the Spheres');
    expect(res.patch.venue).toContain('DY Patil Stadium');
    expect(res.patch.hallLabel).toBe('GATE');
    expect(res.patch.hallValue).toBe('4');
    expect(res.patch.quantity).toBe(3);
    expect(res.patch.bookingId).toBe('DIS-849201');
    expect(res.patch.totalPrice).toBe('4,500');
    expect(res.patch.time).toBe('07:00 PM');
  });

  it('parses a BookMyShow stand-up / sports event confirmation', () => {
    const sample = `
BookMyShow M-Ticket
IPL Final: Mumbai vs Chennai
Wankhede Stadium, Mumbai
26/05/2026 07:30 PM
Stand: East
Seat: B04
Ref No: BMS99812
INR 999
`;
    const res = parseTicketText(sample);
    expect(res.detectedSource).toBe('bookmyshow');
    expect(res.detectedCategory).toBe('event');
    expect(res.patch.hallLabel).toBe('STAND');
    expect(res.patch.hallValue).toBe('East');
    expect(res.patch.seats).toEqual(['B04']);
    expect(res.patch.date).toBe('2026-05-26');
    expect(res.patch.totalPrice).toBe('999');
  });

  it('handles sparse OCR noise gracefully with low confidence', () => {
    const res = parseTicketText('... blurry stub 123 ...');
    expect(res.confidence).toBe('low');
    expect(res.missingFields.length).toBeGreaterThan(0);
  });
});
