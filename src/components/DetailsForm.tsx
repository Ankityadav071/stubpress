import { useRef, useState } from 'react';
import { ImagePlus, Trash2, RotateCcw } from 'lucide-react';
import { compressPosterImage } from '../lib/importers';
import { extractDominantColorFromImage } from '../lib/color';
import { expandSeatTokens } from '../lib/parser';
import type { TicketCategory, TicketData, TicketSource } from '../types/ticket';

export interface DetailsFormProps {
  ticket: TicketData;
  onChange: (patch: Partial<TicketData>) => void;
  onPosterUploaded: (dataUrl: string, sampledTint: string) => void;
}

const inputCls =
  'w-full rounded-lg border border-[#D5CDC0] bg-[#FAF7F2] px-3 py-2 text-[13px] text-[#1F1C19] placeholder:text-[#999084] transition focus:border-[#9F2B2B] focus:bg-white';
const labelCls = 'mb-1 block text-[11px] font-medium text-[#544D45]';

export function DetailsForm({ ticket, onChange, onPosterUploaded }: DetailsFormProps) {
  const posterInputRef = useRef<HTMLInputElement>(null);
  const [seatsInput, setSeatsInput] = useState(ticket.seats.join(', '));
  const [lastTicketId, setLastTicketId] = useState(ticket.id);
  const [uploadingPoster, setUploadingPoster] = useState(false);

  // Keep local raw seat text synced when switching loaded ticket
  if (ticket.id !== lastTicketId) {
    setLastTicketId(ticket.id);
    setSeatsInput(ticket.seats.join(', '));
  }

  const handleCategoryChange = (category: TicketCategory) => {
    const hallLabel = category === 'concert' ? 'GATE' : category === 'event' ? 'STAND' : 'SCREEN';
    onChange({ category, hallLabel });
  };

  const handlePosterFile = async (file: File) => {
    setUploadingPoster(true);
    try {
      const compressed = await compressPosterImage(file, 960, 0.84);
      const sampled = await extractDominantColorFromImage(compressed);
      onPosterUploaded(compressed, sampled);
    } finally {
      setUploadingPoster(false);
    }
  };

  const hallFieldLabel =
    ticket.category === 'concert'
      ? 'Entry Gate'
      : ticket.category === 'event'
      ? 'Stand / Section'
      : 'Screen / Audi';

  const certFieldLabel =
    ticket.category === 'concert'
      ? 'Zone / Phase'
      : ticket.category === 'event'
      ? 'Entry / Detail'
      : 'Rating / Cert';

  const titleLabel =
    ticket.category === 'concert'
      ? 'Artist or festival title'
      : ticket.category === 'event'
      ? 'Match or show title'
      : 'Movie or event title';

  return (
    <div className="space-y-4">
      {/* Source & Category */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <span className={labelCls}>Booked on</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#D5CDC0] bg-[#EFEAE0] p-0.5">
            {(['bookmyshow', 'district', 'manual'] as TicketSource[]).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => onChange({ source: src })}
                className={`rounded-md py-1 text-[10.5px] font-medium transition ${
                  ticket.source === src
                    ? 'bg-[#FAF7F2] text-[#1F1C19] shadow-2xs'
                    : 'text-[#6A6258] hover:text-[#1F1C19]'
                }`}
              >
                {src === 'bookmyshow' ? 'BMS' : src === 'district' ? 'District' : 'Other'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className={labelCls}>Kind of memory</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#D5CDC0] bg-[#EFEAE0] p-0.5">
            {(['cinema', 'concert', 'event'] as TicketCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-md py-1 text-[10.5px] font-medium capitalize transition ${
                  ticket.category === cat
                    ? 'bg-[#FAF7F2] text-[#1F1C19] shadow-2xs'
                    : 'text-[#6A6258] hover:text-[#1F1C19]'
                }`}
              >
                {cat === 'event' ? 'Show' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Poster / Movie Still upload + framing controls */}
      <div className="rounded-xl border border-[#D8D0C2] bg-[#F5F1E9] p-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11.5px] font-semibold text-[#1F1C19]">Poster or photo</p>
            <p className="text-[10.5px] text-[#6B6359]">
              We auto-match the ticket’s ink mood to your image.
            </p>
          </div>
          <div className="flex gap-1.5">
            <input
              ref={posterInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handlePosterFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={uploadingPoster}
              onClick={() => posterInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-[#C9C0B0] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#1F1C19] transition hover:border-[#9F2B2B] hover:text-[#9F2B2B]"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {uploadingPoster ? 'Reading…' : ticket.posterDataUrl ? 'Change' : 'Add image'}
            </button>
            {ticket.posterDataUrl && (
              <button
                type="button"
                aria-label="Remove artwork"
                onClick={() => onChange({ posterDataUrl: '' })}
                className="rounded-md border border-[#D5CDC0] bg-white p-1.5 text-[#6A6258] transition hover:border-red-300 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {ticket.posterDataUrl && (
          <div className="mt-3 space-y-2 border-t border-[#E2DACB] pt-2.5">
            <div className="flex items-center justify-between text-[10.5px] text-[#5D554C]">
              <span>Frame artwork</span>
              <button
                type="button"
                onClick={() => onChange({ posterZoom: 1, posterOffsetX: 0, posterOffsetY: 0 })}
                className="inline-flex items-center gap-1 text-[#9F2B2B] hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <label className="block text-[10px] text-[#6B6359]">
                Zoom ({(ticket.posterZoom || 1).toFixed(1)}×)
                <input
                  type="range"
                  min={1}
                  max={2.2}
                  step={0.05}
                  value={ticket.posterZoom || 1}
                  onChange={(e) => onChange({ posterZoom: parseFloat(e.target.value) })}
                  className="studio-slider mt-1.5 w-full"
                />
              </label>
              <label className="block text-[10px] text-[#6B6359]">
                Left / Right
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={ticket.posterOffsetX || 0}
                  onChange={(e) => onChange({ posterOffsetX: parseInt(e.target.value, 10) })}
                  className="studio-slider mt-1.5 w-full"
                />
              </label>
              <label className="block text-[10px] text-[#6B6359]">
                Up / Down
                <input
                  type="range"
                  min={-40}
                  max={40}
                  step={1}
                  value={ticket.posterOffsetY || 0}
                  onChange={(e) => onChange({ posterOffsetY: parseInt(e.target.value, 10) })}
                  className="studio-slider mt-1.5 w-full"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Title & Subtitle */}
      <div className="space-y-3">
        <div>
          <label htmlFor="field-title" className={labelCls}>
            {titleLabel}
          </label>
          <input
            id="field-title"
            type="text"
            value={ticket.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Interstellar"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-subtitle" className={labelCls}>
            Subtitle or tour note (optional)
          </label>
          <input
            id="field-subtitle"
            type="text"
            value={ticket.subtitle}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            placeholder="10th Anniversary IMAX Re-Release"
            className={inputCls}
          />
        </div>
      </div>

      {/* Venue & City */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="col-span-2">
          <label htmlFor="field-venue" className={labelCls}>
            Venue
          </label>
          <input
            id="field-venue"
            type="text"
            value={ticket.venue}
            onChange={(e) => onChange({ venue: e.target.value })}
            placeholder="PVR: Icon, Lower Parel"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-city" className={labelCls}>
            City
          </label>
          <input
            id="field-city"
            type="text"
            value={ticket.city}
            onChange={(e) => onChange({ city: e.target.value })}
            placeholder="Mumbai"
            className={inputCls}
          />
        </div>
      </div>

      {/* Date & Time */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="field-date" className={labelCls}>
            Date
          </label>
          <input
            id="field-date"
            type="text"
            value={ticket.date}
            onChange={(e) => onChange({ date: e.target.value })}
            placeholder="2026-02-14"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-time" className={labelCls}>
            Time
          </label>
          <input
            id="field-time"
            type="text"
            value={ticket.time}
            onChange={(e) => onChange({ time: e.target.value })}
            placeholder="07:30 PM"
            className={inputCls}
          />
        </div>
      </div>

      {/* Adaptive Hall / Rating / Language / Format */}
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="field-hall" className={labelCls}>
            {hallFieldLabel}
          </label>
          <input
            id="field-hall"
            type="text"
            value={ticket.hallValue}
            onChange={(e) => onChange({ hallValue: e.target.value })}
            placeholder={ticket.category === 'concert' ? '4' : ticket.category === 'event' ? 'East' : 'IMAX 1'}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-cert" className={labelCls}>
            {certFieldLabel}
          </label>
          <input
            id="field-cert"
            type="text"
            value={ticket.certification}
            onChange={(e) => onChange({ certification: e.target.value })}
            placeholder={ticket.category === 'cinema' ? 'U/A 13+' : 'ALL AGES'}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-language" className={labelCls}>
            Language
          </label>
          <input
            id="field-language"
            type="text"
            value={ticket.language}
            onChange={(e) => onChange({ language: e.target.value })}
            placeholder="English"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-format" className={labelCls}>
            Format / Tier
          </label>
          <input
            id="field-format"
            type="text"
            value={ticket.format}
            onChange={(e) => onChange({ format: e.target.value })}
            placeholder="IMAX 2D"
            className={inputCls}
          />
        </div>
      </div>

      {/* Section, Seats, Quantity */}
      <div className="grid grid-cols-4 gap-2.5">
        <div className="col-span-1">
          <label htmlFor="field-section" className={labelCls}>
            Class
          </label>
          <input
            id="field-section"
            type="text"
            value={ticket.section}
            onChange={(e) => onChange({ section: e.target.value })}
            placeholder="PRIME"
            className={inputCls}
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="field-seats" className={labelCls}>
            Seats (e.g. F11, F12 or F10-F14)
          </label>
          <input
            id="field-seats"
            type="text"
            value={seatsInput}
            onChange={(e) => {
              const raw = e.target.value;
              setSeatsInput(raw);
              const parsed = expandSeatTokens(raw);
              onChange({
                seats: parsed,
                ...(parsed.length > 1 ? { quantity: parsed.length } : {}),
              });
            }}
            placeholder="F11, F12"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-qty" className={labelCls}>
            Qty
          </label>
          <input
            id="field-qty"
            type="number"
            min={1}
            max={20}
            value={ticket.quantity}
            onChange={(e) => onChange({ quantity: Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)) })}
            className={inputCls}
          />
        </div>
      </div>

      {/* Booking ID & Pricing */}
      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="field-id" className={labelCls}>
            Booking ID
          </label>
          <input
            id="field-id"
            type="text"
            value={ticket.bookingId}
            onChange={(e) => onChange({ bookingId: e.target.value })}
            placeholder="WMX9K2P"
            className={`${inputCls} font-ticket-mono text-xs`}
          />
        </div>
        <div>
          <label htmlFor="field-unit-price" className={labelCls}>
            Price / ticket
          </label>
          <input
            id="field-unit-price"
            type="text"
            value={ticket.pricePerTicket}
            onChange={(e) => onChange({ pricePerTicket: e.target.value })}
            placeholder="620.00"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="field-total-price" className={labelCls}>
            Total ({ticket.currency || '₹'})
          </label>
          <input
            id="field-total-price"
            type="text"
            value={ticket.totalPrice}
            onChange={(e) => onChange({ totalPrice: e.target.value })}
            placeholder="1,346.40"
            className={inputCls}
          />
        </div>
      </div>

      {/* Personal Memory Note */}
      <div>
        <label htmlFor="field-note" className={labelCls}>
          Memory note (kept on the stub)
        </label>
        <input
          id="field-note"
          type="text"
          value={ticket.memoryNote}
          onChange={(e) => onChange({ memoryNote: e.target.value })}
          placeholder="Write a little line you'll smile at in five years…"
          className={inputCls}
        />
      </div>
    </div>
  );
}
