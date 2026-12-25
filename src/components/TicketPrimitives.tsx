import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';

/** Generates a crisp deterministic barcode SVG from any booking/serial string. */
export function DeterministicBarcode({
  value,
  color = '#1F1C19',
  height = 28,
  className = '',
}: {
  value: string;
  color?: string;
  height?: number;
  className?: string;
}) {
  const bars = useMemo(() => {
    const seedStr = value || 'STUBPRESS-2026';
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const out: Array<{ x: number; w: number }> = [];
    let x = 2;
    const totalBars = 34;
    for (let i = 0; i < totalBars; i++) {
      hash ^= (i + 17) * 2654435761;
      hash = Math.imul(hash, 1597334677);
      const v = (hash >>> 0) % 10;
      const barW = i < 2 || i >= totalBars - 2 ? 1.5 : v > 6 ? 2.8 : v > 3 ? 1.8 : 1;
      const gapW = i < 2 || i >= totalBars - 2 ? 1.2 : v % 3 === 0 ? 2.2 : 1.1;
      out.push({ x, w: barW });
      x += barW + gapW;
    }
    return { bars: out, width: x + 2 };
  }, [value]);

  return (
    <svg
      data-testid="ticket-barcode"
      viewBox={`0 0 ${bars.width} ${height}`}
      className={className}
      preserveAspectRatio="none"
      aria-label={`Barcode for ${value || 'ticket'}`}
    >
      {bars.bars.map((b, idx) => (
        <rect key={idx} x={b.x} y={0} width={b.w} height={height} fill={color} />
      ))}
    </svg>
  );
}

/** Crisp SVG QR code rendered directly in-browser from the booking ID or decoded payload. */
export function TicketQrCode({
  value,
  dark = '#1F1C19',
  light = '#FFFFFF',
  size = 44,
  className = '',
}: {
  value: string;
  dark?: string;
  light?: string;
  size?: number;
  className?: string;
}) {
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  useEffect(() => {
    let active = true;
    const payload = value.trim() || 'STUBPRESS-MEMORY';
    QRCode.toString(payload, {
      type: 'svg',
      margin: 1,
      width: size,
      errorCorrectionLevel: 'M',
      color: { dark, light },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup('');
      });
    return () => {
      active = false;
    };
  }, [value, dark, light, size]);

  if (!svgMarkup) {
    return (
      <div
        data-testid="ticket-qr"
        style={{ width: size, height: size, backgroundColor: light }}
        className={`border border-black/15 ${className}`}
        aria-label="QR code placeholder"
      />
    );
  }

  return (
    <div
      data-testid="ticket-qr"
      style={{ width: size, height: size }}
      className={`overflow-hidden [&_svg]:h-full [&_svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

/** Circular ticket punch notches placed at top and bottom of a vertical tear seam. */
export function SeamNotches({
  color = '#F0ECE4',
  leftPercent,
  size = 11,
}: {
  color?: string;
  leftPercent: string;
  size?: number;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        style={{
          left: leftPercent,
          top: -size / 2,
          width: size,
          height: size,
          backgroundColor: color,
          transform: 'translateX(-50%)',
        }}
        className="pointer-events-none absolute z-30 rounded-full"
      />
      <span
        aria-hidden="true"
        style={{
          left: leftPercent,
          bottom: -size / 2,
          width: size,
          height: size,
          backgroundColor: color,
          transform: 'translateX(-50%)',
        }}
        className="pointer-events-none absolute z-30 rounded-full"
      />
    </>
  );
}

export function sourceLabel(source: 'bookmyshow' | 'district' | 'manual'): string {
  if (source === 'bookmyshow') return 'Booked via BookMyShow';
  if (source === 'district') return 'Booked via District';
  return '';
}
