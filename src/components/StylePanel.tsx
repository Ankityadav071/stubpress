import { Check } from 'lucide-react';
import { STYLE_META, STYLE_THEMES } from '../data/presets';
import type { CodeMode, DisplaySettings, TicketData, TitleFontId } from '../types/ticket';

export interface StylePanelProps {
  ticket: TicketData;
  onChange: (patch: Partial<TicketData>) => void;
  onDisplayChange: (patch: Partial<DisplaySettings>) => void;
}

const FONT_OPTIONS: Array<{ id: TitleFontId; label: string; sampleClass: string }> = [
  { id: 'script', label: 'Script', sampleClass: 'font-script text-[18px] leading-none' },
  { id: 'serif', label: 'Serif', sampleClass: 'font-editorial text-[16px] italic font-semibold leading-none' },
  { id: 'condensed', label: 'Poster', sampleClass: 'font-condensed text-[14px] uppercase tracking-wider leading-none' },
  { id: 'grotesk', label: 'Modern', sampleClass: 'font-grotesk text-[13px] font-bold leading-none' },
];

const CODE_OPTIONS: Array<{ id: CodeMode; label: string }> = [
  { id: 'barcode', label: 'Barcode' },
  { id: 'qr', label: 'QR' },
  { id: 'both', label: 'Both' },
  { id: 'none', label: 'None' },
];

function ToggleRow({
  label,
  description,
  checked,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 rounded-lg border border-[#DDD5C7] bg-[#FAF7F2] px-3 py-2.5 text-left transition hover:border-[#C2B8A6]"
    >
      <div>
        <span className="block text-[12.5px] font-medium text-[#1F1C19]">{label}</span>
        <span className="block text-[10.5px] text-[#6E665C]">{description}</span>
      </div>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-[#9F2B2B]' : 'bg-[#CFC7B9]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-2xs transition-transform ${
            checked ? 'left-4.5' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

export function StylePanel({ ticket, onChange, onDisplayChange }: StylePanelProps) {
  const themes = STYLE_THEMES[ticket.style];
  const splitEligible = Math.max(ticket.seats.length, ticket.quantity || 1) > 1;

  return (
    <div className="space-y-5">
      {/* Five tactile style cards */}
      <div>
        <p className="mb-2 text-[11px] font-medium text-[#544D45]">Ticket style</p>
        <div className="grid grid-cols-1 gap-2">
          {STYLE_META.map((meta) => {
            const active = ticket.style === meta.id;
            const previewTheme = STYLE_THEMES[meta.id][0];
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() =>
                  onChange({
                    style: meta.id,
                    accentTheme: STYLE_THEMES[meta.id][0].id,
                  })
                }
                className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-[#9F2B2B] bg-white shadow-2xs'
                    : 'border-[#D5CDC0] bg-[#FAF7F2] hover:border-[#B6AC9B]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    style={{
                      backgroundColor: previewTheme.bg,
                      borderColor: previewTheme.border,
                    }}
                    className="flex h-8 w-12 shrink-0 items-center justify-center rounded-[3px] border shadow-inner"
                  >
                    <span
                      style={{ backgroundColor: previewTheme.accent }}
                      className="h-1.5 w-6 rounded-full opacity-90"
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] font-semibold text-[#1F1C19]">{meta.name}</span>
                      <span className="rounded bg-[#EFEAE0] px-1.5 py-[1px] font-ticket-mono text-[9.5px] text-[#665E54]">
                        {meta.sizeLabel}
                      </span>
                    </div>
                    <p className="truncate text-[10.5px] text-[#6C645A]">{meta.tagline}</p>
                  </div>
                </div>
                {active && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9F2B2B] text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Title Font Vibe picker (featured for Poster Cinema) */}
      {ticket.style === 'poster-cinema' && (
        <div>
          <p className="mb-2 text-[11px] font-medium text-[#544D45]">Title font mood</p>
          <div className="grid grid-cols-4 gap-1.5">
            {FONT_OPTIONS.map((opt) => {
              const active = ticket.titleFont === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ titleFont: opt.id })}
                  className={`flex flex-col items-center justify-center gap-1 rounded-lg border px-1 py-2.5 transition ${
                    active
                      ? 'border-[#9F2B2B] bg-white text-[#9F2B2B]'
                      : 'border-[#D5CDC0] bg-[#FAF7F2] text-[#2B2621] hover:border-[#B6AC9B]'
                  }`}
                >
                  <span className={opt.sampleClass}>Aa</span>
                  <span className="text-[10px] font-medium">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Color palette swatches */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-medium text-[#544D45]">Ink & paper mood</p>
          {ticket.style === 'poster-cinema' && ticket.posterDataUrl && (
            <button
              type="button"
              onClick={() => onChange({ useAutoTint: !ticket.useAutoTint })}
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition ${
                ticket.useAutoTint
                  ? 'bg-[#9F2B2B]/12 text-[#9F2B2B]'
                  : 'bg-[#E9E3D7] text-[#5B534A]'
              }`}
            >
              {ticket.useAutoTint ? 'Auto from poster: On' : 'Auto from poster: Off'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {themes.map((theme) => {
            const active = ticket.accentTheme === theme.id && !(ticket.style === 'poster-cinema' && ticket.useAutoTint);
            return (
              <button
                key={theme.id}
                type="button"
                title={theme.name}
                onClick={() => onChange({ accentTheme: theme.id, useAutoTint: false })}
                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition ${
                  active
                    ? 'border-[#9F2B2B] bg-white font-medium text-[#1F1C19]'
                    : 'border-[#D5CDC0] bg-[#FAF7F2] text-[#544D45] hover:border-[#ABA192]'
                }`}
              >
                <span
                  style={{ backgroundColor: theme.bg, borderColor: theme.accent }}
                  className="h-3.5 w-3.5 rounded-full border-2"
                />
                <span>{theme.name}</span>
              </button>
            );
          })}

          {ticket.style === 'poster-cinema' && (
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D5CDC0] bg-[#FAF7F2] px-2.5 py-1 text-[11px] text-[#544D45]">
              <input
                type="color"
                value={ticket.posterTint || '#4A2535'}
                onChange={(e) => onChange({ posterTint: e.target.value, useAutoTint: true })}
                className="h-3.5 w-3.5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
              <span>Custom</span>
            </label>
          )}
        </div>
      </div>

      {/* Code style */}
      <div>
        <p className="mb-2 text-[11px] font-medium text-[#544D45]">Ticket code</p>
        <div className="grid grid-cols-4 gap-1 rounded-lg border border-[#D5CDC0] bg-[#EFEAE0] p-0.5">
          {CODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onDisplayChange({ codeMode: opt.id })}
              className={`rounded-md py-1.5 text-[11px] font-medium transition ${
                ticket.display.codeMode === opt.id
                  ? 'bg-[#FAF7F2] text-[#1F1C19] shadow-2xs'
                  : 'text-[#665E54] hover:text-[#1F1C19]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Per-ticket keepsake toggles */}
      <div className="space-y-2">
        <p className="text-[11px] font-medium text-[#544D45]">Keepsake details (saved per ticket)</p>

        <ToggleRow
          label="Split seats into separate stubs"
          description={
            splitEligible
              ? `Creates ${Math.min(20, Math.max(ticket.seats.length, ticket.quantity))} individual numbered tickets.`
              : 'Turn on when you have 2+ seats or passes.'
          }
          checked={ticket.display.splitSeats}
          onToggle={() => onDisplayChange({ splitSeats: !ticket.display.splitSeats })}
        />
        <ToggleRow
          label="Show ticket price"
          description="Turn off if you're printing this as a gift."
          checked={ticket.display.showPrice}
          onToggle={() => onDisplayChange({ showPrice: !ticket.display.showPrice })}
        />
        <ToggleRow
          label="Show booking platform line"
          description="Subtle typographic credit (BookMyShow / District)."
          checked={ticket.display.showSource}
          onToggle={() => onDisplayChange({ showSource: !ticket.display.showSource })}
        />
        <ToggleRow
          label="Show memory note"
          description="Prints your personal quote along the stub."
          checked={ticket.display.showMemoryNote}
          onToggle={() => onDisplayChange({ showMemoryNote: !ticket.display.showMemoryNote })}
        />
      </div>
    </div>
  );
}
