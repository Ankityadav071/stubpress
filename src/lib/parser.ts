import type { TicketCategory, TicketData, TicketSource } from '../types/ticket';

export interface ParseResult {
  patch: Partial<TicketData>;
  detectedSource: TicketSource;
  detectedCategory: TicketCategory;
  foundFields: string[];
  missingFields: string[];
  confidence: 'high' | 'medium' | 'low';
}

const MONTH_MAP: Record<string, string> = {
  jan: '01',
  january: '01',
  feb: '02',
  february: '02',
  mar: '03',
  march: '03',
  apr: '04',
  april: '04',
  may: '05',
  jun: '06',
  june: '06',
  jul: '07',
  july: '07',
  aug: '08',
  august: '08',
  sep: '09',
  sept: '09',
  september: '09',
  oct: '10',
  october: '10',
  nov: '11',
  november: '11',
  dec: '12',
  december: '12',
};

const KNOWN_CITIES = [
  'Mumbai',
  'Navi Mumbai',
  'Thane',
  'Pune',
  'Delhi',
  'New Delhi',
  'Noida',
  'Gurugram',
  'Gurgaon',
  'Bengaluru',
  'Bangalore',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Chandigarh',
  'Kochi',
  'Indore',
  'Lucknow',
  'Surat',
  'Nagpur',
  'Goa',
  'Vadodara',
  'Coimbatore',
];

const LANGUAGES = [
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Kannada',
  'Marathi',
  'Bengali',
  'Punjabi',
  'Gujarati',
  'Korean',
  'Japanese',
];

const FORMATS = ['IMAX 3D', 'IMAX 2D', 'IMAX', '4DX 3D', '4DX', 'Dolby Atmos', 'MX4D', 'ICE 3D', '3D', '2D'];

const VENUE_HINT_RE =
  /\b(PVR|INOX|Cin[eé]polis|Miraj|Wave|Carnival|Mukta|Movietime|IMAX|Stadium|Arena|Grounds|Auditorium|Hall|Theatre|Theater|Amphitheatre|Club|Centre|Center|Mall|Complex|Mahal|Bhavan|Studio)\b/i;

const NOISE_LINE_RE =
  /^(bookmyshow|bms|district|booked on|booking confirmed|order confirmed|m-ticket|e-ticket|your ticket|tickets? for|admit|scan|qr|booking id|order id|ticket id|ref no|reference|amount paid|grand total|total|convenience|taxes|qty|quantity|seat|seats|row|gate|stand|screen|audi|hall|zone|section|powered by|download|share)/i;

export function expandSeatTokens(raw: string, maxStubs = 20): string[] {
  const cleaned = raw.trim();
  if (!cleaned) return [];

  const parts = cleaned
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const result: string[] = [];

  for (const part of parts) {
    if (result.length >= maxStubs) break;

    const rangeMatch = part.match(/^([A-Za-z]+)\s*(\d+)\s*[-–—]\s*(?:([A-Za-z]+)\s*)?(\d+)$/);
    if (rangeMatch) {
      const startPrefix = rangeMatch[1].toUpperCase();
      const startStr = rangeMatch[2];
      const endPrefix = (rangeMatch[3] ?? startPrefix).toUpperCase();
      const endStr = rangeMatch[4];
      const startNum = parseInt(startStr, 10);
      const endNum = parseInt(endStr, 10);

      if (startPrefix === endPrefix && endNum >= startNum && endNum - startNum < 200) {
        const padWidth = startStr.length > 1 && startStr.startsWith('0') ? startStr.length : 0;
        for (let n = startNum; n <= endNum && result.length < maxStubs; n++) {
          const numStr = padWidth > 0 ? String(n).padStart(padWidth, '0') : String(n);
          result.push(`${startPrefix}${numStr}`);
        }
        continue;
      }
    }

    result.push(part);
  }

  return result.slice(0, maxStubs);
}

function normalizeTime(raw: string): string {
  const m12 = raw.match(/\b(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
  if (m12) {
    const h = String(parseInt(m12[1], 10)).padStart(2, '0');
    return `${h}:${m12[2]} ${m12[3].toUpperCase()}`;
  }
  const m24 = raw.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (m24) {
    const h24 = parseInt(m24[1], 10);
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${String(h12).padStart(2, '0')}:${m24[2]} ${suffix}`;
  }
  return '';
}

function normalizeDate(text: string): string {
  // ISO: 2026-01-24
  const iso = text.match(/\b(20\d{2})[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;
  }

  // DD MMM YYYY (with optional weekday)
  const dmyWord = text.match(
    /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)?[a-z]*,?\s*(\d{1,2})\s+([A-Za-z]{3,9}),?\s+(20\d{2})\b/i
  );
  if (dmyWord) {
    const mm = MONTH_MAP[dmyWord[2].toLowerCase()];
    if (mm) {
      return `${dmyWord[3]}-${mm}-${dmyWord[1].padStart(2, '0')}`;
    }
  }

  // MMM DD, YYYY
  const mdyWord = text.match(/\b([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(20\d{2})\b/i);
  if (mdyWord) {
    const mm = MONTH_MAP[mdyWord[1].toLowerCase()];
    if (mm) {
      return `${mdyWord[3]}-${mm}-${mdyWord[2].padStart(2, '0')}`;
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmyNum = text.match(/\b(0?[1-9]|[12]\d|3[01])[/-](0?[1-9]|1[0-2])[/-](20\d{2})\b/);
  if (dmyNum) {
    return `${dmyNum[3]}-${dmyNum[2].padStart(2, '0')}-${dmyNum[1].padStart(2, '0')}`;
  }

  return '';
}

function detectSource(text: string): TicketSource {
  if (/\b(district\.in|zomato\s+live|\bdistrict\b)\b/i.test(text)) {
    return 'district';
  }
  if (/\b(bookmyshow|\bbms\b|m-ticket)\b/i.test(text)) {
    return 'bookmyshow';
  }
  return 'manual';
}

function detectCategory(text: string): TicketCategory {
  if (/\b(concert|festival|tour|live\s+in|fan\s*pit|standing|dj\s+night|gig|stage|lollapalooza|sunburn)\b/i.test(text)) {
    return 'concert';
  }
  if (/\b(ipl|match|vs\.?|stadium|stand:|stand\b|comedy|stand-up|play|theatre\s+play|drama|circus|workshop)\b/i.test(text)) {
    return 'event';
  }
  return 'cinema';
}

function extractCityFromVenue(venue: string, fullText: string): string {
  for (const city of KNOWN_CITIES) {
    const re = new RegExp(`\\b${city}\\b`, 'i');
    if (re.test(venue)) return city;
  }
  for (const city of KNOWN_CITIES) {
    const re = new RegExp(`\\b${city}\\b`, 'i');
    if (re.test(fullText)) return city;
  }
  return '';
}

export function parseTicketText(rawText: string): ParseResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const text = lines.join('\n');

  const detectedSource = detectSource(text);
  const detectedCategory = detectCategory(text);
  const patch: Partial<TicketData> = {
    source: detectedSource,
    category: detectedCategory,
    hallLabel: detectedCategory === 'concert' ? 'GATE' : detectedCategory === 'event' ? 'STAND' : 'SCREEN',
  };
  const foundFields: string[] = [];

  // Booking ID
  const idMatch = text.match(
    /(?:Booking\s*ID|Order\s*ID|Ticket\s*ID|Ref(?:erence)?\s*(?:No\.?|ID)?|Confirmation\s*(?:Code|ID))\s*[:#-]?\s*([A-Z0-9][A-Z0-9-]{4,18})/i
  );
  if (idMatch) {
    patch.bookingId = idMatch[1].toUpperCase();
    foundFields.push('Booking ID');
  }

  // Date & time
  const date = normalizeDate(text);
  if (date) {
    patch.date = date;
    foundFields.push('Date');
  }
  const time = normalizeTime(text);
  if (time) {
    patch.time = time;
    foundFields.push('Time');
  }

  // Price / Amount
  const totalMatch = text.match(
    /(?:Grand\s*Total|Amount\s*Paid|Total(?:\s*Amount)?|Price)\s*[:=-]?\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d{1,2})?)/i
  );
  const genericCurrencyMatch = text.match(/(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i);
  const amountValue = totalMatch?.[1] ?? genericCurrencyMatch?.[1];
  if (amountValue) {
    patch.totalPrice = amountValue;
    patch.currency = '₹';
    foundFields.push('Amount');
  }

  // Certification (cinema rating) — match trailing + ratings like (U/A 16+) without \b truncating at space
  const certMatch = text.match(/(?:^|[\s(])(U\/A(?:[ \t]*\d{1,2}\+)?|UA[ \t]*\d{1,2}\+|PG-13|A|U|S|R)(?=$|[\s),.;])/);
  if (certMatch && (/\b(U\/A|UA\s*\d|PG-13)\b/.test(certMatch[1]) || /\((A|U|S|R)\)/.test(text))) {
    patch.certification = certMatch[1].replace(/\s+/g, ' ').trim();
    foundFields.push('Rating');
  }

  // Language & Format
  for (const lang of LANGUAGES) {
    if (new RegExp(`\\b${lang}\\b`, 'i').test(text)) {
      patch.language = lang;
      break;
    }
  }
  for (const fmt of FORMATS) {
    if (new RegExp(`\\b${fmt.replace(/\s+/g, '\\s+')}\\b`, 'i').test(text)) {
      patch.format = fmt;
      break;
    }
  }

  // Hall / Screen / Audi / Gate / Stand
  const screenMatch = text.match(/\b(?:SCREEN|AUDI(?:TORIUM)?|HALL)[ \t]*[:#-]?[ \t]*([A-Z0-9-]+)/i);
  const gateMatch = text.match(/\b(?:ENTRY[ \t]*)?GATE[ \t]*[:#-]?[ \t]*([A-Z0-9-]+)/i);
  const standMatch = text.match(/\bSTAND[ \t]*[:#-][ \t]*([^\r\n,]{1,24})/i);

  if (gateMatch && detectedCategory !== 'cinema') {
    patch.hallLabel = 'GATE';
    patch.hallValue = gateMatch[1];
  } else if (standMatch && detectedCategory === 'event') {
    patch.hallLabel = 'STAND';
    patch.hallValue = standMatch[1].trim();
  } else if (screenMatch) {
    patch.hallLabel = 'SCREEN';
    patch.hallValue = screenMatch[1];
  } else if (gateMatch) {
    patch.hallLabel = 'GATE';
    patch.hallValue = gateMatch[1];
  }

  // Quantity
  const qtyMatch = text.match(/\b(?:Qty|Quantity|Tickets?)\s*[:#-]?\s*(\d{1,2})\b/i);
  const parsedQty = qtyMatch ? Math.min(20, Math.max(1, parseInt(qtyMatch[1], 10))) : undefined;

  // Seats & Section
  const sectionSeatLine = lines.find((l) =>
    /^(?:GOLD|SILVER|PLATINUM|EXECUTIVE|PRIME|ROYAL|CLASSIC|RECLINER|BALCONY|DRESS\s*CIRCLE|VIP|FAN\s*PIT|GENERAL\s*ADMISSION)\s*[-:•|]\s*.+/i.test(
      l
    )
  );
  const labeledSeatMatch = text.match(
    /(?:Seats?|Seat[ \t]*No\.?)[ \t]*[:=-][ \t]*([^\r\n]{1,40})/i
  );
  const zoneMatch = text.match(/\b(?:Zone|Phase|Tier|Section)[ \t]*[:=-][ \t]*([^\r\n]{2,28})/i);

  if (sectionSeatLine) {
    const [sec, rest] = sectionSeatLine.split(/\s*[-:•|]\s*/);
    patch.section = sec.trim().toUpperCase();
    const expanded = expandSeatTokens(rest ?? '');
    if (expanded.length > 0) {
      patch.seats = expanded;
      foundFields.push('Seats');
    }
  } else if (labeledSeatMatch) {
    const expanded = expandSeatTokens(labeledSeatMatch[1].trim());
    if (expanded.length > 0) {
      patch.seats = expanded;
      foundFields.push('Seats');
    }
  } else if (zoneMatch) {
    const label = zoneMatch[1].trim();
    patch.section = label.toUpperCase();
    patch.seats = [label];
    foundFields.push('Seats');
  } else {
    const inlineSeatLine = lines.find((l) => /^([A-Z]\d{1,2})(?:\s*[,;]\s*[A-Z]\d{1,2})+$/.test(l));
    if (inlineSeatLine) {
      patch.seats = expandSeatTokens(inlineSeatLine);
      foundFields.push('Seats');
    }
  }

  if (parsedQty) {
    patch.quantity = parsedQty;
  } else if (patch.seats && patch.seats.length > 0) {
    patch.quantity = patch.seats.length;
  }

  // Venue & City (skip language/format-only metadata lines like "English • IMAX 2D")
  const isLangFormatLine = (l: string) =>
    new RegExp(`^(${LANGUAGES.join('|')})\\s*[•|/,-]?`, 'i').test(l) && l.split(/\s+/).length <= 5;
  const venueLine =
    lines.find(
      (l) =>
        /\b(PVR|INOX|Cin[eé]polis|Miraj|Wave|Carnival|Mukta|Movietime|Stadium|Arena|Grounds|Auditorium|Hall|Amphitheatre|Bhavan|Mahal)\b/i.test(
          l
        ) &&
        !NOISE_LINE_RE.test(l) &&
        !isLangFormatLine(l) &&
        l.length < 90
    ) ??
    lines.find(
      (l) => VENUE_HINT_RE.test(l) && !NOISE_LINE_RE.test(l) && !isLangFormatLine(l) && l.length < 90
    );
  if (venueLine) {
    patch.venue = venueLine;
    const city = extractCityFromVenue(venueLine, text);
    if (city) patch.city = city;
    foundFields.push('Venue');
  } else {
    const city = extractCityFromVenue('', text);
    if (city) patch.city = city;
  }

  // Title: pick the strongest clean non-metadata line near the top
  const candidateTitle = lines.find((l) => {
    if (l.length < 2 || l.length > 72) return false;
    if (NOISE_LINE_RE.test(l)) return false;
    if (venueLine && l === venueLine) return false;
    if (sectionSeatLine && l === sectionSeatLine) return false;
    if (/\b\d{1,2}:\d{2}\b/.test(l)) return false;
    if (normalizeDate(l)) return false;
    if (/^(₹|Rs\.?|INR)/i.test(l)) return false;
    if (new RegExp(`^(${LANGUAGES.join('|')})\\s*[•|/,-]?`, 'i').test(l) && l.split(/\s+/).length <= 4) {
      return false;
    }
    return /[A-Za-z]{2,}/.test(l);
  });

  if (candidateTitle) {
    patch.title = candidateTitle
      .replace(/\(?(U\/A(?:\s*\d{1,2}\+)?|UA\s*\d{1,2}\+|A|U|PG-13)\)?/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (patch.title) foundFields.push('Title');
  }

  const missingFields: string[] = [];
  if (!patch.title) missingFields.push('Title');
  if (!patch.venue) missingFields.push('Venue');
  if (!patch.date) missingFields.push('Date');
  if (!patch.bookingId) missingFields.push('Booking ID');

  const confidence: ParseResult['confidence'] =
    foundFields.length >= 5 && missingFields.length <= 1
      ? 'high'
      : foundFields.length >= 3
      ? 'medium'
      : 'low';

  return {
    patch,
    detectedSource,
    detectedCategory,
    foundFields,
    missingFields,
    confidence,
  };
}
