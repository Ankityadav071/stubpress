import { DEFAULT_DISPLAY } from '../data/presets';
import type { TicketData } from '../types/ticket';

export const WALLET_STORAGE_KEY = 'stubpress_wallet_v1';

export interface WalletResult {
  ok: boolean;
  tickets: TicketData[];
  error?: string;
}

export interface WalletImportResult {
  ok: boolean;
  importedCount: number;
  tickets: TicketData[];
  error?: string;
}

function normalizeTicket(raw: unknown): TicketData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<TicketData>;
  if (typeof obj.id !== 'string' || typeof obj.title !== 'string') return null;
  return {
    id: obj.id,
    source: obj.source ?? 'manual',
    category: obj.category ?? 'cinema',
    title: obj.title,
    subtitle: obj.subtitle ?? '',
    venue: obj.venue ?? '',
    city: obj.city ?? '',
    date: obj.date ?? '',
    time: obj.time ?? '',
    language: obj.language ?? '',
    format: obj.format ?? '',
    certification: obj.certification ?? '',
    hallLabel: obj.hallLabel ?? 'SCREEN',
    hallValue: obj.hallValue ?? '',
    section: obj.section ?? '',
    seats: Array.isArray(obj.seats) ? obj.seats.map(String) : [],
    quantity: typeof obj.quantity === 'number' && obj.quantity > 0 ? obj.quantity : 1,
    bookingId: obj.bookingId ?? '',
    pricePerTicket: obj.pricePerTicket ?? '',
    totalPrice: obj.totalPrice ?? '',
    currency: obj.currency ?? '₹',
    qrPayload: obj.qrPayload ?? '',
    memoryNote: obj.memoryNote ?? '',
    posterDataUrl: obj.posterDataUrl ?? '',
    posterZoom: typeof obj.posterZoom === 'number' ? obj.posterZoom : 1,
    posterOffsetX: typeof obj.posterOffsetX === 'number' ? obj.posterOffsetX : 0,
    posterOffsetY: typeof obj.posterOffsetY === 'number' ? obj.posterOffsetY : 0,
    posterTint: obj.posterTint ?? '#4A2535',
    useAutoTint: typeof obj.useAutoTint === 'boolean' ? obj.useAutoTint : true,
    titleFont: obj.titleFont ?? 'script',
    style: obj.style ?? 'poster-cinema',
    accentTheme: obj.accentTheme ?? 'burgundy-plum',
    display: {
      ...DEFAULT_DISPLAY,
      ...(obj.display ?? {}),
    },
    createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };
}

export function loadWallet(): TicketData[] {
  try {
    const raw = localStorage.getItem(WALLET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeTicket).filter((t): t is TicketData => t !== null);
  } catch {
    return [];
  }
}

function writeWallet(tickets: TicketData[]): WalletResult {
  try {
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(tickets));
    return { ok: true, tickets };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    return {
      ok: false,
      tickets,
      error: isQuota
        ? 'Your browser storage is full. Try removing an old ticket or exporting a JSON backup.'
        : 'Could not save to browser storage right now.',
    };
  }
}

export function saveWalletTicket(ticket: TicketData): WalletResult {
  const existing = loadWallet();
  const stamped: TicketData = { ...ticket, updatedAt: Date.now() };
  const idx = existing.findIndex((item) => item.id === ticket.id);
  const next =
    idx >= 0
      ? existing.map((item, i) => (i === idx ? stamped : item))
      : [stamped, ...existing];
  const res = writeWallet(next);
  return res.ok ? res : { ...res, tickets: existing };
}

export function deleteWalletTicket(id: string): WalletResult {
  const existing = loadWallet();
  const next = existing.filter((item) => item.id !== id);
  const res = writeWallet(next);
  return res.ok ? res : { ...res, tickets: existing };
}

export function exportWalletJson(tickets: TicketData[]): string {
  return JSON.stringify(
    {
      app: 'StubPress',
      version: 1,
      exportedAt: new Date().toISOString(),
      tickets,
    },
    null,
    2
  );
}

export function importWalletJson(json: string): WalletImportResult {
  try {
    const parsed = JSON.parse(json);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.tickets)
      ? parsed.tickets
      : null;

    if (!list) {
      return {
        ok: false,
        importedCount: 0,
        tickets: loadWallet(),
        error: 'This backup file does not look like a StubPress Memory Wallet export.',
      };
    }

    const incoming = list
      .map((item: unknown) => normalizeTicket(item))
      .filter((t: TicketData | null): t is TicketData => t !== null);
    const existing = loadWallet();
    const byId = new Map<string, TicketData>();
    for (const item of existing) byId.set(item.id, item);
    for (const item of incoming) byId.set(item.id, item);

    const merged = Array.from(byId.values()).sort((a, b) => b.updatedAt - a.updatedAt);
    const writeRes = writeWallet(merged);
    if (!writeRes.ok) {
      return {
        ok: false,
        importedCount: 0,
        tickets: existing,
        error: writeRes.error,
      };
    }
    return {
      ok: true,
      importedCount: incoming.length,
      tickets: merged,
    };
  } catch {
    return {
      ok: false,
      importedCount: 0,
      tickets: loadWallet(),
      error: 'Could not read that JSON file. Please pick an unmodified StubPress backup.',
    };
  }
}
