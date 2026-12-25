import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TicketRenderer } from '../TicketRenderer';
import { DEMO_TICKETS } from '../../data/presets';
import { expandTicketStubs } from '../../lib/tickets';
import type { TicketStyleId } from '../../types/ticket';

const ALL_STYLES: TicketStyleId[] = [
  'poster-cinema',
  'vintage-cinema',
  'thermal-receipt',
  'concert-pass',
  'classic-stub',
];

describe('TicketRenderer', () => {
  it('renders title, venue, and booking ID across all five physical ticket styles', () => {
    for (const style of ALL_STYLES) {
      const ticket = { ...DEMO_TICKETS[0], style };
      const { unmount } = render(<TicketRenderer ticket={ticket} />);
      expect(screen.getAllByText(/Interstellar/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/PVR: Icon/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/WMX9K2P/i).length).toBeGreaterThan(0);
      unmount();
    }
  });

  it('renders Poster Cinema hero elements: ADMIT ONE, vertical RATING, and font class', () => {
    const ticket = { ...DEMO_TICKETS[0], style: 'poster-cinema' as const, titleFont: 'script' as const };
    render(<TicketRenderer ticket={ticket} />);
    expect(screen.getByText(/ADMIT ONE/i)).toBeInTheDocument();
    expect(screen.getByText(/RATING:\s*U\/A 13\+/i)).toBeInTheDocument();
    const titleEl = screen.getByTestId('poster-title');
    expect(titleEl.className).toContain('font-script');
  });

  it('adapts Poster Cinema vertical bar for concert category', () => {
    const concert = { ...DEMO_TICKETS[1], style: 'poster-cinema' as const };
    render(<TicketRenderer ticket={concert} />);
    expect(screen.getByText(/GATE:\s*4/i)).toBeInTheDocument();
  });

  it('honors per-ticket display toggles for price, source, memory note, and codes', () => {
    const ticket = {
      ...DEMO_TICKETS[0],
      style: 'poster-cinema' as const,
      display: {
        showSource: false,
        showPrice: false,
        codeMode: 'none' as const,
        showMemoryNote: false,
        splitSeats: false,
      },
    };
    render(<TicketRenderer ticket={ticket} />);
    expect(screen.queryByText(/₹/)).not.toBeInTheDocument();
    expect(screen.queryByText(/BookMyShow/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Still hits like/i)).not.toBeInTheDocument();
    expect(screen.queryByTestId('ticket-barcode')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ticket-qr')).not.toBeInTheDocument();
  });

  it('shows split badge and TOTAL (N) label when rendering split unnumbered passes', () => {
    const ticket = {
      ...DEMO_TICKETS[1],
      style: 'poster-cinema' as const,
      seats: ['GA Standing'],
      quantity: 3,
      pricePerTicket: '',
      totalPrice: '4,500.00',
      display: { ...DEMO_TICKETS[1].display, splitSeats: true },
    };
    const stubs = expandTicketStubs(ticket);
    render(<TicketRenderer ticket={ticket} stub={stubs[0]} />);
    expect(screen.getByText(/1 OF 3/i)).toBeInTheDocument();
    expect(screen.getByText(/TOTAL \(3\)/i)).toBeInTheDocument();
  });

  it('scales proportionally when fitted into a 6x2 slot for wider templates', () => {
    const ticket = { ...DEMO_TICKETS[0], style: 'vintage-cinema' as const };
    render(<TicketRenderer ticket={ticket} fitWidthMm={152.4} fitHeightMm={50.8} />);
    const scaler = screen.getByTestId('ticket-fit-scaler');
    expect(scaler.style.transform).toContain('scale(');
  });
});
