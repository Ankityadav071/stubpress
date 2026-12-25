import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DetailsForm } from '../DetailsForm';
import { ImportPanel } from '../ImportPanel';
import { DEMO_TICKETS } from '../../data/presets';

describe('DetailsForm', () => {
  it('adapts labels cleanly when switching event category', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DetailsForm ticket={{ ...DEMO_TICKETS[0], category: 'cinema' }} onChange={onChange} onPosterUploaded={vi.fn()} />
    );
    expect(screen.getByText(/Screen \/ Audi/i)).toBeInTheDocument();
    expect(screen.getByText(/Rating \/ Cert/i)).toBeInTheDocument();

    rerender(
      <DetailsForm ticket={{ ...DEMO_TICKETS[1], category: 'concert' }} onChange={onChange} onPosterUploaded={vi.fn()} />
    );
    expect(screen.getByText(/Entry Gate/i)).toBeInTheDocument();
    expect(screen.getByText(/Zone \/ Phase/i)).toBeInTheDocument();

    rerender(
      <DetailsForm ticket={{ ...DEMO_TICKETS[2], category: 'event' }} onChange={onChange} onPosterUploaded={vi.fn()} />
    );
    expect(screen.getByText(/Stand \/ Section/i)).toBeInTheDocument();
  });

  it('emits title and seat updates', () => {
    const onChange = vi.fn();
    render(<DetailsForm ticket={DEMO_TICKETS[0]} onChange={onChange} onPosterUploaded={vi.fn()} />);

    const titleInput = screen.getByLabelText(/Movie or event title/i);
    fireEvent.change(titleInput, { target: { value: 'Dune: Part Two' } });
    expect(onChange).toHaveBeenCalledWith({ title: 'Dune: Part Two' });
  });
});

describe('ImportPanel', () => {
  const bmsSample = `
BookMyShow Booking Confirmed
Interstellar (U/A 13+)
PVR: Icon, Mumbai
Sat, 24 Jan 2026 | 07:30 PM
SCREEN 2
GOLD - F10, F11
Booking ID: BMS12345
Amount Paid: ₹900.00
`;

  it('applies parsed BookMyShow text directly when canvas is empty', () => {
    const onApplyImport = vi.fn();
    render(
      <ImportPanel
        hasExistingContent={false}
        onApplyImport={onApplyImport}
        onLoadDemo={vi.fn()}
      />
    );

    const textarea = screen.getByPlaceholderText(/Paste your BookMyShow or District/i);
    fireEvent.change(textarea, { target: { value: bmsSample } });
    fireEvent.click(screen.getByRole('button', { name: /Read ticket text/i }));

    expect(onApplyImport).toHaveBeenCalledTimes(1);
    const [patch] = onApplyImport.mock.calls[0];
    expect(patch.bookingId).toBe('BMS12345');
  });

  it('asks confirmation before overwriting existing ticket details', () => {
    const onApplyImport = vi.fn();
    render(
      <ImportPanel
        hasExistingContent={true}
        onApplyImport={onApplyImport}
        onLoadDemo={vi.fn()}
      />
    );

    const textarea = screen.getByPlaceholderText(/Paste your BookMyShow or District/i);
    fireEvent.change(textarea, { target: { value: bmsSample } });
    fireEvent.click(screen.getByRole('button', { name: /Read ticket text/i }));

    expect(onApplyImport).not.toHaveBeenCalled();
    expect(screen.getByText(/Replace current ticket details\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes, replace/i }));
    expect(onApplyImport).toHaveBeenCalledTimes(1);
  });
});
