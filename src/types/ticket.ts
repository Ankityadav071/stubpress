export type TicketSource = 'bookmyshow' | 'district' | 'manual';

export type TicketCategory = 'cinema' | 'concert' | 'event';

export type TicketStyleId =
  | 'poster-cinema'
  | 'vintage-cinema'
  | 'thermal-receipt'
  | 'concert-pass'
  | 'classic-stub';

export type TitleFontId = 'script' | 'serif' | 'condensed' | 'grotesk';

export type CodeMode = 'qr' | 'barcode' | 'both' | 'none';

export type PrintFormat = '4x6-2up' | '4x6-1up' | 'a4';

export interface DisplaySettings {
  showSource: boolean;
  showPrice: boolean;
  codeMode: CodeMode;
  showMemoryNote: boolean;
  splitSeats: boolean;
}

export interface TicketData {
  id: string;
  source: TicketSource;
  category: TicketCategory;
  title: string;
  subtitle: string;
  venue: string;
  city: string;
  date: string;
  time: string;
  language: string;
  format: string;
  certification: string;
  hallLabel: string;
  hallValue: string;
  section: string;
  seats: string[];
  quantity: number;
  bookingId: string;
  pricePerTicket: string;
  totalPrice: string;
  currency: string;
  qrPayload: string;
  memoryNote: string;
  posterDataUrl: string;
  posterZoom: number;
  posterOffsetX: number;
  posterOffsetY: number;
  posterTint: string;
  useAutoTint: boolean;
  titleFont: TitleFontId;
  style: TicketStyleId;
  accentTheme: string;
  display: DisplaySettings;
  createdAt: number;
  updatedAt: number;
}

export interface ExpandedStub {
  seatLabel: string;
  splitIndex?: number;
  splitTotal?: number;
  displayPrice: string;
  displayPriceLabel: string;
  serialCode: string;
}

export interface StyleTheme {
  id: string;
  name: string;
  bg: string;
  paper: string;
  ink: string;
  muted: string;
  accent: string;
  border: string;
  isDark?: boolean;
}

export interface StyleMeta {
  id: TicketStyleId;
  name: string;
  tagline: string;
  sizeLabel: string;
  widthMm: number;
  heightMm: number;
  supportsPoster: boolean;
}
