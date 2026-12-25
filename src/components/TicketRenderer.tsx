import { getTheme } from '../data/presets';
import { expandTicketStubs, getStyleDimensions } from '../lib/tickets';
import type { ExpandedStub, TicketData } from '../types/ticket';
import { PosterCinema } from './tickets/PosterCinema';
import { VintageCinema } from './tickets/VintageCinema';
import { ThermalReceipt } from './tickets/ThermalReceipt';
import { ConcertPass } from './tickets/ConcertPass';
import { ClassicStub } from './tickets/ClassicStub';

export interface TicketRendererProps {
  ticket: TicketData;
  stub?: ExpandedStub;
  fitWidthMm?: number;
  fitHeightMm?: number;
  className?: string;
}

export function TicketRenderer({
  ticket,
  stub,
  fitWidthMm,
  fitHeightMm,
  className = '',
}: TicketRendererProps) {
  const activeStub = stub ?? expandTicketStubs(ticket)[0];
  const theme = getTheme(ticket.style, ticket.accentTheme);
  const native = getStyleDimensions(ticket.style);

  const renderTicket = () => {
    switch (ticket.style) {
      case 'poster-cinema':
        return <PosterCinema ticket={ticket} stub={activeStub} theme={theme} />;
      case 'vintage-cinema':
        return <VintageCinema ticket={ticket} stub={activeStub} theme={theme} />;
      case 'thermal-receipt':
        return <ThermalReceipt ticket={ticket} stub={activeStub} theme={theme} />;
      case 'concert-pass':
        return <ConcertPass ticket={ticket} stub={activeStub} theme={theme} />;
      case 'classic-stub':
        return <ClassicStub ticket={ticket} stub={activeStub} theme={theme} />;
    }
  };

  if (fitWidthMm && fitHeightMm) {
    const scale = Math.min(fitWidthMm / native.widthMm, fitHeightMm / native.heightMm);
    const needsScale = Math.abs(scale - 1) > 0.005;

    return (
      <div
        style={{ width: `${fitWidthMm}mm`, height: `${fitHeightMm}mm` }}
        className={`relative flex items-center justify-center overflow-hidden ${className}`}
      >
        <div
          data-testid="ticket-fit-scaler"
          style={
            needsScale
              ? {
                  transform: `scale(${scale.toFixed(4)})`,
                  transformOrigin: 'center center',
                }
              : undefined
          }
          className="shrink-0"
        >
          {renderTicket()}
        </div>
      </div>
    );
  }

  return <div className={className}>{renderTicket()}</div>;
}
