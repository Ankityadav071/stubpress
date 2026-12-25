import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PrintSheet, type PrintSheetItem } from '../PrintSheet';
import { DEMO_TICKETS } from '../../data/presets';
import { expandTicketStubs } from '../../lib/tickets';
import type { TicketStyleId } from '../../types/ticket';

function makeItems(count: number, style: TicketStyleId = 'poster-cinema'): PrintSheetItem[] {
  const ticket = { ...DEMO_TICKETS[0], style };
  const baseStub = expandTicketStubs(ticket)[0];
  return Array.from({ length: count }, (_, idx) => ({
    key: `item-${idx}`,
    ticket,
    stub: { ...baseStub, serialCode: `STUB-${idx + 1}` },
  }));
}

describe('PrintSheet', () => {
  it('shows center cut guide and empty bottom slot actions on 4x6-2up with 1 ticket', () => {
    const onDup = vi.fn();
    render(
      <PrintSheet
        items={makeItems(1, 'poster-cinema')}
        format="4x6-2up"
        onFormatChange={vi.fn()}
        showCutMarks={true}
        onToggleCutMarks={vi.fn()}
        onDuplicateForSecondSlot={onDup}
        onPickSecondFromWallet={vi.fn()}
      />
    );
    expect(screen.getAllByTestId('print-page')).toHaveLength(1);
    expect(screen.getByTestId('center-cut-line')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Duplicate this stub/i }));
    expect(onDup).toHaveBeenCalledTimes(1);
  });

  it('paginates 3 stubs onto 2 pages in 4x6-2up mode', () => {
    render(
      <PrintSheet
        items={makeItems(3, 'poster-cinema')}
        format="4x6-2up"
        onFormatChange={vi.fn()}
        showCutMarks={true}
        onToggleCutMarks={vi.fn()}
      />
    );
    expect(screen.getAllByTestId('print-page')).toHaveLength(2);
  });

  it('paginates 5 poster-cinema stubs onto 2 A4 pages (4+1)', () => {
    render(
      <PrintSheet
        items={makeItems(5, 'poster-cinema')}
        format="a4"
        onFormatChange={vi.fn()}
        showCutMarks={true}
        onToggleCutMarks={vi.fn()}
      />
    );
    const pages = screen.getAllByTestId('print-page');
    expect(pages).toHaveLength(2);
    expect(pages[0].querySelectorAll('[data-testid="print-slot"]')).toHaveLength(4);
    expect(pages[1].querySelectorAll('[data-testid="print-slot"]')).toHaveLength(1);
  });

  it('paginates 4 vintage-cinema stubs onto 2 A4 pages (3+1)', () => {
    render(
      <PrintSheet
        items={makeItems(4, 'vintage-cinema')}
        format="a4"
        onFormatChange={vi.fn()}
        showCutMarks={true}
        onToggleCutMarks={vi.fn()}
      />
    );
    const pages = screen.getAllByTestId('print-page');
    expect(pages).toHaveLength(2);
    expect(pages[0].querySelectorAll('[data-testid="print-slot"]')).toHaveLength(3);
    expect(pages[1].querySelectorAll('[data-testid="print-slot"]')).toHaveLength(1);
  });

  it('switches print format when user clicks format pills', () => {
    const onFormatChange = vi.fn();
    render(
      <PrintSheet
        items={makeItems(1, 'poster-cinema')}
        format="4x6-2up"
        onFormatChange={onFormatChange}
        showCutMarks={true}
        onToggleCutMarks={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /4×6" Card/i }));
    expect(onFormatChange).toHaveBeenCalledWith('4x6-1up');
    fireEvent.click(screen.getByRole('button', { name: /A4 Sheet/i }));
    expect(onFormatChange).toHaveBeenCalledWith('a4');
  });
});
