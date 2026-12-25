import type {
  DisplaySettings,
  StyleMeta,
  StyleTheme,
  TicketCategory,
  TicketData,
  TicketStyleId,
} from '../types/ticket';

export const DEFAULT_DISPLAY: DisplaySettings = {
  showSource: true,
  showPrice: true,
  codeMode: 'barcode',
  showMemoryNote: true,
  splitSeats: false,
};

export const STYLE_META: StyleMeta[] = [
  {
    id: 'poster-cinema',
    name: 'Poster Cinema',
    tagline: 'Full-bleed 6"×2" photo keepsake strip',
    sizeLabel: '6" × 2"',
    widthMm: 152.4,
    heightMm: 50.8,
    supportsPoster: true,
  },
  {
    id: 'vintage-cinema',
    name: 'Vintage Cinema',
    tagline: 'Cotton-paper frame & rubber stamp seal',
    sizeLabel: '172 × 72mm',
    widthMm: 172,
    heightMm: 72,
    supportsPoster: true,
  },
  {
    id: 'thermal-receipt',
    name: 'Box Office',
    tagline: 'Crisp multiplex counter stub aesthetic',
    sizeLabel: '172 × 72mm',
    widthMm: 172,
    heightMm: 72,
    supportsPoster: false,
  },
  {
    id: 'concert-pass',
    name: 'Concert Pass',
    tagline: 'Collector gig stub with foil accent',
    sizeLabel: '178 × 76mm',
    widthMm: 178,
    heightMm: 76,
    supportsPoster: true,
  },
  {
    id: 'classic-stub',
    name: 'Archival Stub',
    tagline: 'Quiet museum-grade editorial layout',
    sizeLabel: '172 × 72mm',
    widthMm: 172,
    heightMm: 72,
    supportsPoster: true,
  },
];

export const STYLE_THEMES: Record<TicketStyleId, StyleTheme[]> = {
  'poster-cinema': [
    {
      id: 'burgundy-plum',
      name: 'Burgundy Plum',
      bg: '#4A2535',
      paper: '#2D1722',
      ink: '#FAF6F0',
      muted: '#DFD2C8',
      accent: '#C98A7A',
      border: '#7A4C5E',
      isDark: true,
    },
    {
      id: 'midnight-slate',
      name: 'Midnight Slate',
      bg: '#1E2D3B',
      paper: '#111A24',
      ink: '#F4F7FA',
      muted: '#C3D0DC',
      accent: '#98B6CE',
      border: '#445C73',
      isDark: true,
    },
    {
      id: 'forest-noir',
      name: 'Forest Noir',
      bg: '#243B32',
      paper: '#14231D',
      ink: '#F3F6F1',
      muted: '#C7D6CB',
      accent: '#97B8A2',
      border: '#47695B',
      isDark: true,
    },
    {
      id: 'sepia-umber',
      name: 'Sepia Umber',
      bg: '#4E3422',
      paper: '#2E1E14',
      ink: '#FAF4EC',
      muted: '#DFCDBB',
      accent: '#D4A574',
      border: '#7D583F',
      isDark: true,
    },
    {
      id: 'crimson-velvet',
      name: 'Crimson Velvet',
      bg: '#5B1F27',
      paper: '#331116',
      ink: '#FAF5F2',
      muted: '#E4CAC8',
      accent: '#DF9595',
      border: '#8A3B45',
      isDark: true,
    },
  ],
  'vintage-cinema': [
    {
      id: 'ivory-crimson',
      name: 'Ivory & Crimson',
      bg: '#F4ECDC',
      paper: '#FBF7EE',
      ink: '#2A1F1A',
      muted: '#6D5B4E',
      accent: '#9E2A2B',
      border: '#9E2A2B',
    },
    {
      id: 'parchment-espresso',
      name: 'Parchment',
      bg: '#EDE3CE',
      paper: '#F7F1E3',
      ink: '#2B2118',
      muted: '#6E5E4F',
      accent: '#5B3A29',
      border: '#6E5340',
    },
    {
      id: 'matinee-blue',
      name: 'Matinee Blue',
      bg: '#DCE4EC',
      paper: '#EEF3F7',
      ink: '#1A2736',
      muted: '#4D6075',
      accent: '#234E70',
      border: '#234E70',
    },
    {
      id: 'sage-charcoal',
      name: 'Sage Club',
      bg: '#DFE6DB',
      paper: '#F0F4EC',
      ink: '#1E2820',
      muted: '#536256',
      accent: '#355245',
      border: '#355245',
    },
  ],
  'thermal-receipt': [
    {
      id: 'classic-thermal',
      name: 'Counter White',
      bg: '#F7F7F5',
      paper: '#FFFFFF',
      ink: '#161616',
      muted: '#585858',
      accent: '#161616',
      border: '#BDBDB8',
    },
    {
      id: 'aged-slip',
      name: 'Aged Slip',
      bg: '#EFEBE0',
      paper: '#F8F5EC',
      ink: '#22201C',
      muted: '#615C52',
      accent: '#3B342C',
      border: '#C6BFAE',
    },
    {
      id: 'pink-roll',
      name: 'Rose Roll',
      bg: '#F6E7E8',
      paper: '#FCF4F5',
      ink: '#26181A',
      muted: '#6B5054',
      accent: '#8D2A38',
      border: '#D4B5BA',
    },
    {
      id: 'blue-carbon',
      name: 'Carbon Blue',
      bg: '#E8EEF5',
      paper: '#F3F7FB',
      ink: '#132238',
      muted: '#4C607B',
      accent: '#1E4072',
      border: '#B4C3D6',
    },
  ],
  'concert-pass': [
    {
      id: 'midnight-amber',
      name: 'Midnight Amber',
      bg: '#14151B',
      paper: '#1C1E26',
      ink: '#F8F5EE',
      muted: '#B5B0A6',
      accent: '#E2A03F',
      border: '#353846',
      isDark: true,
    },
    {
      id: 'vinyl-coral',
      name: 'Vinyl Coral',
      bg: '#191417',
      paper: '#241C20',
      ink: '#FBF4F0',
      muted: '#C7B4B9',
      accent: '#E86F5A',
      border: '#443239',
      isDark: true,
    },
    {
      id: 'cobalt-cream',
      name: 'Cobalt Stage',
      bg: '#172959',
      paper: '#1E3572',
      ink: '#FAF5EC',
      muted: '#C4CFE9',
      accent: '#F2C166',
      border: '#405B9D',
      isDark: true,
    },
    {
      id: 'emerald-gold',
      name: 'Emerald Gold',
      bg: '#102C25',
      paper: '#163B32',
      ink: '#F6F3EC',
      muted: '#B7CFC6',
      accent: '#D9B467',
      border: '#315C50',
      isDark: true,
    },
  ],
  'classic-stub': [
    {
      id: 'museum-stone',
      name: 'Museum Stone',
      bg: '#F7F4EE',
      paper: '#FDFBF7',
      ink: '#1E1B18',
      muted: '#665E56',
      accent: '#8E2F26',
      border: '#D5CEC2',
    },
    {
      id: 'ink-cobalt',
      name: 'Archival Blue',
      bg: '#F4F6F9',
      paper: '#FBFCFE',
      ink: '#16202E',
      muted: '#55657A',
      accent: '#1F4B8E',
      border: '#CBD4DF',
    },
    {
      id: 'olive-press',
      name: 'Olive Press',
      bg: '#F3F4EE',
      paper: '#FAFBF7',
      ink: '#1F241D',
      muted: '#5C6358',
      accent: '#485E3B',
      border: '#CED2C4',
    },
    {
      id: 'obsidian-linen',
      name: 'Obsidian',
      bg: '#1E1D1B',
      paper: '#272522',
      ink: '#F5F2EC',
      muted: '#B2AAA0',
      accent: '#D3A16A',
      border: '#403C37',
      isDark: true,
    },
  ],
};

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/** Atmospheric plum-and-starlight cinema artwork for the default Poster Cinema demo. */
const CINEMA_POSTER_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 320" width="900" height="320">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1A101E"/>
      <stop offset="48%" stop-color="#4A2535"/>
      <stop offset="100%" stop-color="#7B4E54"/>
    </linearGradient>
    <radialGradient id="glow" cx="62%" cy="46%" r="42%">
      <stop offset="0%" stop-color="#F6D5B0" stop-opacity="0.95"/>
      <stop offset="32%" stop-color="#D49573" stop-opacity="0.58"/>
      <stop offset="68%" stop-color="#6A3342" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#1A101E" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#F5D9B5" stop-opacity="0.05"/>
      <stop offset="38%" stop-color="#F7DFC2" stop-opacity="0.88"/>
      <stop offset="64%" stop-color="#DDA280" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#F5D9B5" stop-opacity="0.05"/>
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#22121D" stop-opacity="0"/>
      <stop offset="100%" stop-color="#160B12" stop-opacity="0.95"/>
    </linearGradient>
  </defs>
  <rect width="900" height="320" fill="url(#sky)"/>
  <circle cx="560" cy="148" r="190" fill="url(#glow)"/>
  <g fill="#FBF1E4" opacity="0.72">
    <circle cx="64" cy="48" r="1.4"/><circle cx="132" cy="84" r="1.1"/><circle cx="195" cy="36" r="1.6"/>
    <circle cx="248" cy="108" r="1"/><circle cx="312" cy="52" r="1.3"/><circle cx="388" cy="28" r="1.5"/>
    <circle cx="442" cy="74" r="1.1"/><circle cx="712" cy="42" r="1.4"/><circle cx="786" cy="92" r="1.2"/>
    <circle cx="834" cy="54" r="1.5"/><circle cx="118" cy="158" r="1"/><circle cx="282" cy="148" r="1.2"/>
    <circle cx="668" cy="204" r="1.1"/><circle cx="792" cy="168" r="1.3"/><circle cx="848" cy="224" r="1"/>
  </g>
  <ellipse cx="560" cy="148" rx="164" ry="30" transform="rotate(-14 560 148)" fill="none" stroke="url(#ring)" stroke-width="14"/>
  <circle cx="560" cy="148" r="56" fill="#0D080C"/>
  <circle cx="560" cy="148" r="58" fill="none" stroke="#F8E2C8" stroke-opacity="0.82" stroke-width="3"/>
  <ellipse cx="560" cy="148" rx="134" ry="20" transform="rotate(-14 560 148)" fill="none" stroke="#FCE7CF" stroke-opacity="0.5" stroke-width="4"/>
  <path d="M0 248 Q160 220 330 250 T670 238 T900 260 L900 320 L0 320 Z" fill="#1E1019" opacity="0.86"/>
  <path d="M0 272 Q220 248 450 274 T900 266 L900 320 L0 320 Z" fill="url(#ground)"/>
</svg>
`);

/** Warm golden stadium concert spotlights illustration. */
const CONCERT_POSTER_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 320" width="900" height="320">
  <defs>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0E1220"/>
      <stop offset="55%" stop-color="#1E2036"/>
      <stop offset="100%" stop-color="#130E18"/>
    </linearGradient>
    <linearGradient id="beam1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F7C772" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#F7C772" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="beam2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E77B63" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#E77B63" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="beam3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#76B7C6" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="#76B7C6" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="900" height="320" fill="url(#night)"/>
  <polygon points="180,0 40,320 260,320" fill="url(#beam3)"/>
  <polygon points="450,0 290,320 610,320" fill="url(#beam1)"/>
  <polygon points="710,0 560,320 850,320" fill="url(#beam2)"/>
  <g opacity="0.65">
    <circle cx="145" cy="195" r="4" fill="#FDE7B4"/><circle cx="235" cy="212" r="3" fill="#F69E87"/>
    <circle cx="328" cy="182" r="4.5" fill="#9BD7E6"/><circle cx="422" cy="206" r="3.5" fill="#FDE7B4"/>
    <circle cx="518" cy="176" r="4" fill="#FDE7B4"/><circle cx="608" cy="198" r="3.5" fill="#F69E87"/>
    <circle cx="716" cy="188" r="4.2" fill="#9BD7E6"/><circle cx="792" cy="215" r="3" fill="#FDE7B4"/>
    <circle cx="88" cy="238" r="2.8" fill="#FDE7B4"/><circle cx="290" cy="234" r="2.6" fill="#F69E87"/>
    <circle cx="468" cy="230" r="3.2" fill="#FFFFFF"/><circle cx="660" cy="236" r="2.6" fill="#FDE7B4"/>
  </g>
  <path d="M0 284 Q90 250 180 278 T360 274 T540 280 T720 270 T900 286 L900 320 L0 320 Z" fill="#0B090E"/>
</svg>
`);

/** Intimate warm theater stage spotlight illustration for comedy/events. */
const EVENT_POSTER_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 320" width="900" height="320">
  <defs>
    <linearGradient id="hall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#221712"/>
      <stop offset="55%" stop-color="#5C2D22"/>
      <stop offset="100%" stop-color="#2A1511"/>
    </linearGradient>
    <radialGradient id="spot" cx="50%" cy="38%" r="45%">
      <stop offset="0%" stop-color="#F7DFB4" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#C87E4E" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#221712" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="900" height="320" fill="url(#hall)"/>
  <ellipse cx="450" cy="140" rx="340" ry="180" fill="url(#spot)"/>
  <rect x="444" y="138" width="12" height="118" rx="6" fill="#180F0C" opacity="0.88"/>
  <circle cx="450" cy="126" r="14" fill="#180F0C" opacity="0.9"/>
  <ellipse cx="450" cy="272" rx="180" ry="22" fill="#F2D4A0" opacity="0.18"/>
  <path d="M0 0 L95 0 L68 320 L0 320 Z" fill="#1A0C0B" opacity="0.55"/>
  <path d="M805 0 L900 0 L900 320 L832 320 Z" fill="#1A0C0B" opacity="0.55"/>
</svg>
`);

export const DEMO_TICKETS: TicketData[] = [
  {
    id: 'demo-cinema-interstellar',
    source: 'bookmyshow',
    category: 'cinema',
    title: 'Interstellar',
    subtitle: '10th Anniversary IMAX Re-Release',
    venue: 'PVR: Icon, Lower Parel',
    city: 'Mumbai',
    date: '2026-02-14',
    time: '07:30 PM',
    language: 'English',
    format: 'IMAX 2D',
    certification: 'U/A 13+',
    hallLabel: 'SCREEN',
    hallValue: 'IMAX 1',
    section: 'PRIME',
    seats: ['F11', 'F12'],
    quantity: 2,
    bookingId: 'WMX9K2P',
    pricePerTicket: '620.00',
    totalPrice: '1,346.40',
    currency: '₹',
    qrPayload: 'BMS|WMX9K2P|INTERSTELLAR|F11,F12',
    memoryNote: 'Still hits like the very first time.',
    posterDataUrl: CINEMA_POSTER_SVG,
    posterZoom: 1,
    posterOffsetX: 0,
    posterOffsetY: 0,
    posterTint: '#4A2535',
    useAutoTint: true,
    titleFont: 'script',
    style: 'poster-cinema',
    accentTheme: 'burgundy-plum',
    display: { ...DEFAULT_DISPLAY },
    createdAt: 1739540000000,
    updatedAt: 1739540000000,
  },
  {
    id: 'demo-concert-coldplay',
    source: 'district',
    category: 'concert',
    title: 'Music of the Spheres',
    subtitle: 'Coldplay • Live in Mumbai',
    venue: 'DY Patil Stadium',
    city: 'Navi Mumbai',
    date: '2026-01-19',
    time: '06:00 PM',
    language: 'Live',
    format: 'WORLD TOUR',
    certification: 'ALL AGES',
    hallLabel: 'GATE',
    hallValue: '4',
    section: 'STANDING — A',
    seats: ['GA Standing'],
    quantity: 2,
    bookingId: 'DIS-849201',
    pricePerTicket: '4,500.00',
    totalPrice: '9,480.00',
    currency: '₹',
    qrPayload: 'DISTRICT|DIS-849201|COLDPLAY|GA2',
    memoryNote: 'Screaming Fix You with 50,000 strangers.',
    posterDataUrl: CONCERT_POSTER_SVG,
    posterZoom: 1,
    posterOffsetX: 0,
    posterOffsetY: 0,
    posterTint: '#1E2036',
    useAutoTint: false,
    titleFont: 'condensed',
    style: 'concert-pass',
    accentTheme: 'midnight-amber',
    display: { ...DEFAULT_DISPLAY, codeMode: 'both' },
    createdAt: 1737300000000,
    updatedAt: 1737300000000,
  },
  {
    id: 'demo-event-zakir',
    source: 'bookmyshow',
    category: 'event',
    title: 'Papa Yaar',
    subtitle: 'Zakir Khan Live',
    venue: 'Shanmukhananda Hall',
    city: 'Mumbai',
    date: '2025-11-08',
    time: '08:00 PM',
    language: 'Hindi',
    format: 'STAND-UP',
    certification: '16+',
    hallLabel: 'STAND',
    hallValue: 'BALCONY',
    section: 'GOLD',
    seats: ['C14'],
    quantity: 1,
    bookingId: 'BMS4R7T2',
    pricePerTicket: '1,499.00',
    totalPrice: '1,622.90',
    currency: '₹',
    qrPayload: 'BMS|BMS4R7T2|PAPAYAAR|C14',
    memoryNote: 'Laughed until my cheeks hurt.',
    posterDataUrl: EVENT_POSTER_SVG,
    posterZoom: 1,
    posterOffsetX: 0,
    posterOffsetY: 0,
    posterTint: '#5C2D22',
    useAutoTint: true,
    titleFont: 'serif',
    style: 'vintage-cinema',
    accentTheme: 'ivory-crimson',
    display: { ...DEFAULT_DISPLAY },
    createdAt: 1731090000000,
    updatedAt: 1731090000000,
  },
];

export function createBlankTicket(category: TicketCategory = 'cinema'): TicketData {
  const hallLabel = category === 'concert' ? 'GATE' : category === 'event' ? 'STAND' : 'SCREEN';
  const now = Date.now();
  return {
    id: globalThis.crypto.randomUUID(),
    source: 'bookmyshow',
    category,
    title: '',
    subtitle: '',
    venue: '',
    city: '',
    date: '',
    time: '',
    language: category === 'cinema' ? 'Hindi' : '',
    format: category === 'cinema' ? '2D' : '',
    certification: category === 'cinema' ? 'U/A' : '',
    hallLabel,
    hallValue: '',
    section: '',
    seats: [],
    quantity: 1,
    bookingId: '',
    pricePerTicket: '',
    totalPrice: '',
    currency: '₹',
    qrPayload: '',
    memoryNote: '',
    posterDataUrl: '',
    posterZoom: 1,
    posterOffsetX: 0,
    posterOffsetY: 0,
    posterTint: '#4A2535',
    useAutoTint: true,
    titleFont: category === 'concert' ? 'condensed' : 'script',
    style: category === 'concert' ? 'concert-pass' : 'poster-cinema',
    accentTheme: category === 'concert' ? 'midnight-amber' : 'burgundy-plum',
    display: { ...DEFAULT_DISPLAY },
    createdAt: now,
    updatedAt: now,
  };
}

export function getTheme(style: TicketStyleId, themeId?: string): StyleTheme {
  const list = STYLE_THEMES[style];
  if (!themeId) return list[0];
  return list.find((t) => t.id === themeId) ?? list[0];
}
