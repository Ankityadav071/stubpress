# StubPress — Printable Keepsake Ticket Designer (Design Doc)

**Date:** 2026-12-25  
**Status:** Draft (pending builder check & user approval)  
**Location:** `/home/antigravity/stubpress/docs/superpowers/specs/2026-12-25-stubpress-design.md`

---

## 1. Intent & Why

Digital ticket apps like **BookMyShow** and **District (by Zomato)** make booking effortless, but leave people with plain mobile QR screenshots instead of physical ticket stubs they can tuck into a journal, frame, pin to a corkboard, or gift to a friend.

**StubPress** turns digital tickets from BookMyShow or District — or details typed from memory — into authentic, tactile, real-world printable ticket stubs designed for **preserving memories**.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Let users import tickets from **BookMyShow** and **District** effortlessly via:
  1. Drag-and-drop / file picker for **ticket screenshots** (PNG/JPG/WEBP) parsed in-browser with OCR (`tesseract.js`).
  2. Drag-and-drop / file picker for **ticket PDFs** parsed in-browser with text extraction (`pdfjs-dist`).
  3. **Paste confirmation text** (email / SMS / WhatsApp message text).
  4. **Manual entry / live editing** — every parsed field is immediately editable, and users can start from a blank template for older memories.
- Support **both movies and live events** via three smart event categories whose labels and fields adapt automatically:
  - **Cinema / Movie** (Screen, Format e.g. IMAX/3D/2D/4DX, Language, Rating/Cert e.g. U/A, Auditorium, Row/Seat).
  - **Concert / Festival** (Artist/Tour, Gate, Zone/Phase e.g. Fan Pit / Gold / GA, Entry Time, Venue/Arena).
  - **Sports / Comedy / Show** (Match/Show Title, Stand/Section, Gate, Row/Seat, Venue/Stadium).
- Offer multiple **authentic physical ticket stub styles** with selectable ink/paper colorways, optional poster/cover image crop, optional personal memory note ("Watched with friends • First IMAX"), and subtle physical details (perforated tear line, scalloped notches, serial/stub number, authentic-looking barcode/QR derived from booking ID).
- Produce **true-to-scale printable sheets (A4)** with subtle crop/cut marks, optional **split-by-seat** (e.g., 3 seats → 3 individual keepsake stubs arranged cleanly on one A4 page), plus **high-DPI PNG download** and browser **Print / Save as PDF**.
- Offer a private, device-local **Memory Wallet** (`localStorage`) so users can save, revisit, edit, re-print, or print a batch of their collected stubs without creating an account.
- Keep **100% of user data on-device** (no server upload of screenshots, PDFs, or booking codes).

### Non-Goals
- Official venue-entry ticket replacement or guarantee of scanner compatibility at cinema/event gates (this is a keepsake/memory tool, not an admission pass).
- Direct automatic fetching from BookMyShow or District accounts, APIs, booking IDs, or URLs (neither platform provides a public API).
- User accounts, cloud sync, backend database, or social sharing feeds.
- Ticket payment, resale, or fake/forged ticket verification tooling.

### Anti-Goals (Failure even if it technically works)
- **Generic SaaS/card aesthetic** — if the generated tickets look like flat Bootstrap/Tailwind cards instead of crisp, nostalgic, real-world physical ticket stubs, the product fails.
- **Cluttered or intimidating import flow** — users should never be blocked by a slow or inaccurate OCR scan; they must be able to review, fix, or skip straight to typing in seconds.
- **Sending private ticket screenshots/codes to external servers** — violates the privacy advantage of the chosen architecture.
- **Broken print scaling** — printing directly via browser Print must cleanly suppress app chrome (sidebars, headers, buttons) and render the ticket at real-world millimeter dimensions on A4 with visible cut guides and zero clipping.

---

## 3. Constraints

- **No public APIs:** BookMyShow and District have no public endpoints to retrieve booking details automatically. Input must come from user-provided screenshots, PDFs, pasted text, or manual entry.
- **Locale & Currency:** Built with Indian ticketing conventions in mind — `₹` (INR) default currency, BookMyShow/District phrasing (`Booking ID`, `BMS`, `District`, `Screen`, `Audi`, `M-Ticket`, `U/A`, `PVR`, `INOX`, `Cinépolis`, `Miraj`, etc.), and common date formats (`DD MMM YYYY`, `Sat, 24 Jan 2026`). Currency symbol remains editable for international trips/memories.
- **Browser OCR limits:** `tesseract.js` downloads ~10–15MB of language data on first OCR use and takes a few seconds per image; stylized or dark-mode screenshots may yield imperfect fields. The UI must show clear progress states, gracefully handle OCR failure, and let the user paste/type or tweak any field immediately.
- **Static hosting:** Zero backend runtime, zero required environment variables or API keys.

---

## 4. Approaches Considered

1. **Client-side web app (React + TypeScript + Vite) — SELECTED**
   - *How it works:* All parsing (`tesseract.js` for images, `pdfjs-dist` for PDFs, custom regex/heuristic parser for BookMyShow & District text), QR/barcode generation (`qrcode`, `jsbarcode` or clean SVG Code-128), high-DPI raster export (`html-to-image` / canvas), print layout (`@media print` in real `mm` units), and `localStorage` Memory Wallet run entirely in the browser.
   - *Tradeoffs:* Total privacy (nothing leaves the device), zero hosting/API cost, and standard browser caching (no full PWA/service-worker required; manual entry, editing, SVG/CSS rendering, and printing work even if fonts/OCR CDN are unavailable, while first-time OCR and web fonts load over HTTPS). First-time OCR model download takes a few seconds and can misread fancy fonts, mitigated by inline editable fields.
   - *Why chosen:* Best balance of user privacy, zero operational overhead, and rich interactive keepsake tooling.

2. **Full-stack app with backend vision AI + database**
   - *Tradeoffs:* Higher OCR accuracy on unusual screenshots and cross-device sync, but requires backend infrastructure, paid vision API keys, user accounts, and sends private ticket screenshots to third-party servers. Rejected as unnecessary overhead for a keepsake tool.

3. **Minimal single-page HTML/JS site**
   - *Tradeoffs:* Zero build step, but awkward for bundling reliable PDF/OCR workers, structured multi-template components, high-DPI PNG export, and A4 multi-stub print imposition. Rejected.

---

## 5. Product & Technical Design

### 5.1 Core Data Model (`TicketData`)

A single normalized `TicketData` structure powers the parser, editor, live preview, exporter, print sheet, and Memory Wallet:

- `id`: string (UUID, for saved wallet items)
- `source`: `'bookmyshow' | 'district' | 'manual'`
- `category`: `'cinema' | 'concert' | 'event'` (smart label adaptation)
- `title`: string (movie name, artist/festival, match/show)
- `subtitle`: string (optional tagline, tour name, home vs. away, director/comedian)
- `venue`: string (e.g., `PVR: Icon, Lower Parel`)
- `city`: string (optional, e.g., `Mumbai`)
- `date`: string (ISO `YYYY-MM-DD` or display string if freeform legacy date)
- `time`: string (e.g., `07:30 PM`)
- `language`: string (optional — cinema: `Hindi`, `English`, `Tamil`, etc.)
- `format`: string (optional — cinema: `IMAX 3D`, `2D`, `4DX`, `Dolby Atmos`; concert/event: `Live`, `VIP`, `GA`)
- `certification`: string (optional — cinema: `U`, `U/A 13+`, `U/A 16+`, `A`)
- `hallLabel`: string (default: `SCREEN` for cinema, `GATE` for concert, `STAND` for event; editable value e.g. `Audi 4` / `Gate 2`)
- `section`: string (optional — e.g., `GOLD`, `BALCONY`, `FAN PIT`, `EAST STAND`)
- `seats`: string[] (parsed individual seat labels, e.g. `["F12", "F13", "F14"]`, or single label like `["GA Standing"]`)
- `quantity`: number
- `bookingId`: string (e.g., `WMX9K2P` or `DIS-849201`)
- `pricePerTicket`: string (optional, display string e.g. `450.00`)
- `totalPrice`: string (optional, display string e.g. `1,490.00`)
- `currency`: string (default `'₹'`)
- `qrPayload`: string (defaults to `bookingId` or imported QR text if decoded from screenshot/PDF; can optionally be toggled off or switched to barcode-only)
- `memoryNote`: string (optional personal keepsake note, e.g., `"Birthday night with Riya & Dev"`)
- `posterDataUrl`: string (optional cropped user-uploaded movie still/poster image, compressed client-side before storing in `localStorage`)
- `posterZoom`: number (optional, default `1`, range `1–2.2` for framing artwork on `poster-cinema` & poster-enabled templates)
- `posterOffsetX`: number (optional, `-50` to `50` percentage pan)
- `posterOffsetY`: number (optional, `-50` to `50` percentage pan)
- `posterTint`: string (optional hex color; auto-sampled from the uploaded poster image's dominant muted tone, overridable via swatch/color picker)
- `titleFont`: `'script' | 'serif' | 'condensed' | 'grotesk'` (optional, for tuning `poster-cinema` title vibe — e.g., script for gothic/drama, serif for prestige, condensed for action/sci-fi, grotesk for indie/concert)
- `style`: `'poster-cinema' | 'vintage-cinema' | 'thermal-receipt' | 'concert-pass' | 'classic-stub'`
- `accentTheme`: string (curated ink/paper palette preset ID per style)
- `display`: per-ticket keepsake preferences stored with each saved stub (so batch prints can mix a gift stub with price hidden and a personal stub with price shown):
  - `showSource`: boolean (default `true` when source is `bookmyshow` or `district`)
  - `showPrice`: boolean (default `true`)
  - `codeMode`: `'qr' | 'barcode' | 'both' | 'none'` (default `'barcode'` or template-appropriate default)
  - `showMemoryNote`: boolean (default `true`)
  - `splitSeats`: boolean (default `false`; splits individual stubs when `Math.max(seats.length, quantity) > 1`)
- `createdAt`: number (timestamp)
- `updatedAt`: number (timestamp)

### 5.2 Multi-Input Import & Parsing Pipeline

1. **Screenshot Drop (PNG / JPG / WEBP)**
   - Attempt fast **QR code decoding** (`jsqr` on canvas) first so if the original BookMyShow/District QR is clear, we capture its exact payload (optional — shown as a status pill, never required).
   - Run **Tesseract.js OCR** (`eng`) in a Web Worker with a visible progress bar (`Loading reader...` → `Reading ticket...` → `Extracting fields...`).
   - Optionally let the user keep/inspect the uploaded screenshot in a collapsible "Compare with original" toggle next to the editor so fixing any misread field takes 2 seconds.
2. **PDF Drop**
   - Extract text layers directly with `pdfjs-dist` (instant, near-100% accuracy for digital e-ticket PDFs).
   - If a PDF is image-only (no embedded text), fall back automatically to rendering page 1 to an offscreen canvas and running the same OCR pipeline.
3. **Paste Text**
   - Textarea accepts copied SMS, email, or WhatsApp booking confirmations from BookMyShow or District.
4. **Heuristic Parser (`parseTicketText`)**
   - Detects `source` (`BookMyShow` / `BMS` / `bms` vs. `District` / `Zomato Live` / `district.in`) and suggests `category` (`cinema` vs `concert` vs `event`).
   - Extracts using targeted, tolerant regex + line-context heuristics:
     - **Booking ID:** `Booking ID`, `Order ID`, `Ticket ID`, `Ref No`, alphanumeric token patterns.
     - **Date & Time:** Common Indian formats (`Sat, 24 Jan 2026`, `24/01/2026`, `2026-01-24`, `07:30 PM`, `19:30`).
     - **Seats:** `Seat(s)`, `Row`, comma-separated row-number patterns (`A12, A13`, `EXECUTIVE - F10, F11`, `GOLD - G4`), `GA`, `Standing`, `Fan Pit`.
     - **Screen / Audi / Gate / Stand:** `SCREEN 3`, `Audi 2`, `Hall 1`, `Gate 4`, `Entry Gate`, `North Stand`.
     - **Language / Format / Cert:** `(U/A)`, `(A)`, `(U)`, `U/A 13+`, `IMAX`, `3D`, `2D`, `4DX`, `Dolby`, `Hindi`, `English`, `Tamil`, `Telugu`, `Malayalam`, `Kannada`, `Marathi`, `Bengali`, `Punjabi`.
     - **Venue & City:** Lines matching known theater/arena keywords (`PVR`, `INOX`, `Cinépolis`, `Cinepolis`, `Miraj`, `IMAX`, `Stadium`, `Arena`, `Grounds`, `Auditorium`, `Club`, `Centre`, `Center`, `Mall`, `Complex`).
     - **Amount:** `₹`, `Rs.`, `INR`, `Total`, `Amount Paid`, `Grand Total`.
     - **Title:** Best high-confidence non-metadata line near the top (or after `Tickets for` / `Booking Confirmed for`).
   - Shows a friendly confidence summary banner (e.g., `"Found 8 fields from BookMyShow — review below before printing"`) and highlights any missing core fields (Title, Date, Venue) gently without blocking preview or export.
   - **Never auto-overwrites** edits the user already made without confirming if they import a new file over a filled ticket.

### 5.3 Ticket Stub Styles & Keepsake Craft

Five distinct, genuinely tactile physical ticket designs, each rendered as crisp real-world vector/CSS markup at exact physical millimeter dimensions:

1. **Poster Cinema Stub (`poster-cinema` — featured default, inspired by viral 4×6" photo memorabilia stubs!)** — Exact **6" × 2" (`152.4 × 50.8mm`)** collector strip (two fit edge-to-edge on one **4×6" photo print** with zero wasted paper!). Features:
   - Full-bleed movie poster/still artwork spanning the entire ticket body, with zoom/pan controls to frame faces cleanly.
   - **Auto-extracted dominant color tint** sampled from the uploaded image (canvas median/bucket sampling), creating seamless vignette, rating bar, and translucent stub continuation (plus manual color override).
   - Left vertical micro-strip: `ADMIT ONE`.
   - Top crisp metadata strip over subtle gradient: `VENUE • SCREEN • SEAT`.
   - Stylized movie/event title overlaid directly on the artwork, with 4 switchable vibe fonts (`script`, `serif`, `condensed`, `grotesk`).
   - Vertical rotated divider bar between body and stub: `RATING: U/A 13+` (adapts to `GATE` / `ZONE` for concerts & events).
   - Right tear-off stub continuing a softly faded/tinted crop of the poster artwork, carrying `TICKET PRICE`, `DATE`, `SHOWTIME`, `SEAT`, `BOOKING ID`, and optional QR/barcode.
   - When no image is uploaded yet, renders a rich moody editorial gradient backdrop with subtle grain so it still looks stunning immediately (and demo movie/concert tickets come with crisp stylized SVG artwork placeholders).
2. **Vintage Cinema (`vintage-cinema`)** — `172 × 72mm` (fits 3/A4) or scales cleanly to `6" × 2"` strip on 4×6" mode. Warm cream/ivory cotton-paper feel (subtle SVG grain texture), double-border ornamental frame, classic notched side punch-outs, serif/condensed display title + monospace stamp metadata, rubber-stamp seal (`ADMIT ONE` / `MEMORY STUB` / city stamp), dashed perforated tear-off right stub with vertical rotated barcode, seat box, and booking ID.
3. **Box Office Thermal (`thermal-receipt`)** — `172 × 72mm` crisp off-white/slate thermal paper aesthetic inspired by authentic Indian multiplex counter stubs, clean bold monospace hierarchy (custom mark, no trademarked logos), horizontal rule dividers, perforated tear line, stark `SCREEN / ROW / SEAT` grid, scannable-style barcode + `₹` price breakdown.
4. **Concert & Festival Pass (`concert-pass`)** — `178 × 76mm` rich dark or vibrant collector colorway (poster-friendly!), optional left/background faded poster artwork slot, bold editorial typography, subtle foil-style accent strip (print-safe), `GATE / ZONE / DATE` badges, perforated stub carrying QR code and edition/serial number (`NO. 01 / 03`).
5. **Classic Keepsake Stub (`classic-stub`)** — `172 × 72mm` minimalist museum-grade ticket stub with generous whitespace, structured editorial grid, crisp hairline perforation, subtle color edge tab indicating event type or plain typographic source badge (`Booked via BookMyShow` / `Booked via District`), optional personal memory note along the footer strip.

Each style includes **4–5 curated color themes** (for `poster-cinema`, defaults to **Auto from Poster** plus manual presets like *Burgundy Plum*, *Midnight Slate*, *Forest Noir*, *Sepia Amber*, *Crimson Velvet*; for Vintage: *Ivory & Crimson*, *Parchment & Espresso*, *Ticket Blue*, *Sage & Charcoal*; etc.).

**Keepsake details (toggleable per ticket in Customize panel):**
- Source attribution pill (`BOOKMYSHOW` / `DISTRICT` / hidden)
- Show/hide **Price** (great when printing as a gift!)
- Show/hide **QR Code** / **Barcode** / **Both** / **None**
- Show/hide **Personal Memory Note** (displayed subtly on stub footer or back/margin)
- **Split seats into separate tickets** toggle: triggers whenever `Math.max(seats.length, quantity) > 1` (covers both assigned seats like `F12, F13, F14` and multi-quantity unnumbered passes like `3 × GA Standing`). Previews and prints one unique keepsake stub per ticket (labeled `1 OF 3`, `2 OF 3`, `3 OF 3`), vs. a single combined group ticket. When showing price on split stubs, prefer `pricePerTicket`; if only `totalPrice` is available, display `totalPrice` labeled `TOTAL (N)` so the app never invents a fee breakdown.
- **Poster / Movie Still upload** with zoom & X/Y framing controls + auto dominant color extraction (compressed client-side before storing in `localStorage`).
- **Title Font Style** selector for `poster-cinema` (`Script`, `Serif`, `Condensed`, `Grotesk`).
- Optional **Show Cut Guides / Perforation Marks** on print sheet.
- **Load Demo Ticket** quick actions (*Sample Movie*, *Sample Concert*, *Sample Match*) so first-time visitors immediately see the magic before uploading their own ticket.

### 5.4 Layout & User Experience

A focused, calm **Craft Studio** layout (light warm paper studio backdrop so the physical tickets pop visually):
- **Header (compact):** Brand wordmark `StubPress`, tagline (`Keepsake ticket studio`), buttons for **Memory Wallet** (with count badge), **Import Ticket** (re-open dropzone), and primary **Print / Export** action.
- **Desktop Workspace (2-column):**
  - **Left column (Control Studio, ~400–440px, scrollable):** Tabbed or stacked clean sections:
    1. **Import** (drop screenshot/PDF, paste text, or pick a demo ticket; shows OCR progress & "Compare original" thumbnail when a file was imported).
    2. **Details** (Source toggle, Event Category toggle, Title, Venue, City, Date, Time, adaptive fields for Cinema/Concert/Event, Seats tag input, Booking ID, Price, Memory Note, Poster/Still upload + framing slider).
    3. **Style** (5 template selector cards led by `Poster Cinema`, title font vibe picker, auto-color + palette swatches, display toggles: Split Seats, Price, QR/Barcode, Source tag, Cut Marks).
  - **Right column (Live Stage):**
    - Subtle drafting-mat / archival desk canvas with soft dot/paper surface where the live ticket(s) sit with realistic physical drop shadow and subtle hover tilt.
    - Quick view switcher above the stage: **Ticket View** (inspect & admire single or split stubs) vs. **Print Sheet** (true-to-scale preview with paper format selector: **`4×6" Photo (2-Up)`**, **`4×6" Card (1-Up)`**, **`A4 Sheet`**!).
    - Bottom action bar on stage: **Save to Wallet**, **Download PNG** (single crisp high-DPI stub, OR **300 DPI `4×6"` Print PNG — `1800×1200 px`** ready to take straight to a photo print shop!), **Print / Save PDF**.
- **Mobile / Narrow screens:** Clean segmented toggle between **Edit** and **Preview** with sticky Print/Export bar so it works smoothly on phones (where most people keep BookMyShow/District screenshots!).

### 5.5 Print Sheet Layout (`@media print` + `4×6"` Photo & `A4`)

Users can choose between three physical print sheets directly above the Print Sheet preview:

1. **`4×6" Photo Print — 2-Up Strips` (`152.4 × 101.6mm`, landscape — *default for `poster-cinema`!*)**
   - Two `6" × 2"` (`152.4 × 50.8mm`) cinema tickets stacked cleanly on one standard **4×6 inch** glossy/matte photo print with a subtle dashed horizontal center cut line!
   - Uses `@page { size: 152.4mm 101.6mm; margin: 0; }` when printed directly, AND exports as an exact **300 DPI `1800 × 1200 px` PNG** so users can send it straight to any local photo studio, Blinkit/photo kiosk, or home photo printer (very cheap and looks like real cinema memorabilia!).
   - If the user picks a wider `172×72mm` / `178×76mm` template in `4×6" 2-Up` mode, cleanly scales it down proportionally into the `152.4 × 50.8mm` slot (`object-fit`/CSS transform scale) so nothing clips!
   - When only 1 ticket is active on the sheet, offers a quick **"Duplicate to fill bottom slot"** or **"Pick 2nd ticket from Wallet"** button so the second half of the 4×6" print isn't wasted!
2. **`4×6" Photo Print — Single Card` (`152.4 × 101.6mm`, landscape)**
   - One bold full-frame collector ticket filling a single 4×6" photo print with even margins or edge-to-edge bleed + faint trim guide (ideal for framing on a desk or gifting).
3. **`A4 Sheet` (`210 × 297mm`, portrait — home/office cardstock printer)**
   - Uses `@page { size: A4 portrait; margin: 10mm; }` with exact `mm` units and faint dashed corner crop marks + automatic pagination (`break-inside: avoid`):
     - **`poster-cinema` (`152.4 × 50.8mm`):** **4 strips per A4 page** (`4 × 50.8mm + 3 × 8mm = 227.2mm`, generous room inside `277mm` printable height for cut guides).
     - **Standard stubs (`172 × 72mm` / `178 × 76mm` Concert Pass):** **3 stubs per A4 page** (`232mm` / `244mm` inside `277mm` height).

- When printing from the **Memory Wallet**, users can select multiple saved tickets to pack them together onto **4×6" photo pairs** or **A4 sheets**.
- Forces `print-color-adjust: exact` / `-webkit-print-color-adjust: exact` so poster colors, paper tints, and dark passes print faithfully.
- Automatically hides all UI chrome, buttons, shadows, and desk textures during print.
- Includes a concise inline **Printing Tip** popover tailored to the selected format (e.g., for 4×6": *"Download 4×6 PNG (1800×1200 px) and print borderless on glossy/matte 4×6 photo paper at any local photo shop"*; for A4: *"180–250 GSM matte cardstock, Scale: 100%, Background Graphics ON"*).

### 5.6 Memory Wallet (`localStorage`)

- Stores saved `TicketData[]` under a versioned key (`stubpress_wallet_v1`).
- Displays a clean slide-over drawer with mini previews, search/filter by category (`All`, `Cinema`, `Concert`, `Events`), quick actions (**Edit**, **Duplicate**, **Delete**, **Add to Print Sheet**), and **Export/Import Wallet JSON** backup so users don't lose memories if they clear browser data.
- Handles `localStorage` quota gracefully (resizes/compresses uploaded poster images to lightweight JPEG data URLs, max ~600px wide, before saving, and shows a clear notice if storage is full).

### 5.7 Visual Design Direction

- **Studio UI Aesthetic:** Warm archival print-shop feel — soft warm stone/newsprint studio canvas (`#F4F1EA` / `#ECE8DE`), deep ink charcoal (`#1C1917`), muted graphite secondary text (`#57534E`), tactile subtle hairline borders (`#D6D1C4`), and one restrained ticket-stub vermilion/stamp-red accent (`#C2410C` or `#B91C1C`) for primary actions.
- **Typography:** Load clean Google Fonts suited to real-world tickets & print studios (`Cormorant Garamond` / `Playfair Display` for serif, `Great Vibes` or `Pinyon Script` for cinematic script titles, `Oswald` for condensed action/thriller titles, `Space Grotesk` / `Inter` for clean UI & modern passes, `JetBrains Mono` / `IBM Plex Mono` for ticket metadata, booking IDs, and thermal receipts) with crisp system fallbacks so offline/print works seamlessly.
- **No copyrighted brand impersonation:** Refer to BookMyShow and District plainly as attribution text (`Booked via BookMyShow`, `Booked via District`) without copying their proprietary logos or claiming official endorsement.

### 5.8 Edge Cases & Error Handling

- **Messy/blurry OCR or dark-mode screenshots:** Never fail silently. Show extracted fields + a friendly note ("Couldn't read a couple of fields — please double-check") + keep the original image expandable for easy visual reference.
- **Corrupted or unsupported file:** Inline validation error (accepts PNG, JPG, WEBP, PDF) with max sensible client-side guard (e.g., 20MB).
- **Zero seats or custom seat text:** Accepts freeform text like `"Unassigned"`, `"Balcony Front"`, `"Standing — Zone A"`.
- **Long movie/venue titles:** Graceful font-size scaling or multi-line clamping so text never overflows the perforated stub border or clips on print.
- **Multi-seat splitting edge case:** Handle ranges like `F10-F14` or `A1, A2, A3` cleanly by expanding comma-separated lists and simple numeric ranges (capped safely, e.g., max 20 stubs to avoid freezing export/print).
- **Special characters & INR symbol:** Verify `₹` renders crisply in chosen fonts both in browser preview and exported PNG/print.

---

## 6. Project Structure (Left to Builder for Minor Details)

Suggested layout inside `/home/antigravity/stubpress/`:
- `index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`
- `src/types/ticket.ts` — `TicketData`, `PrintFormat`, template/theme types, wallet schema
- `src/data/presets.ts` — curated color themes, style metadata, sample BookMyShow & District demo tickets (with stylized SVG poster art)
- `src/lib/parser.ts` — heuristic `parseTicketText` tuned for BookMyShow & District + seat range expansion
- `src/lib/importers.ts` — PDF text extraction (`pdfjs-dist`), QR decoding (`jsqr`), OCR (`tesseract.js`), image compression & **dominant color extraction** (`extractDominantColor`)
- `src/lib/storage.ts` — versioned `localStorage` Memory Wallet + JSON backup/restore
- `src/lib/export.ts` — high-DPI PNG export (`html-to-image`), including exact **300 DPI `1800 × 1200 px` `4×6"` Print PNG**
- `src/components/TicketRenderer.tsx` — dispatcher + shared Barcode / QR / Perforation primitives
- `src/components/tickets/` — 5 tactile ticket style components (`PosterCinema.tsx`, `VintageCinema.tsx`, `ThermalReceipt.tsx`, `ConcertPass.tsx`, `ClassicStub.tsx`)
- `src/components/ImportPanel.tsx` — drag-drop zone, paste text, OCR progress, demo triggers, compare original
- `src/components/DetailsForm.tsx` — adaptive editable fields by event category + poster upload/zoom/pan framing controls
- `src/components/StylePanel.tsx` — 5 style cards, title font vibe picker, auto-color + theme swatches, keepsake toggles
- `src/components/PrintSheet.tsx` — true-to-scale preview & `@media print` for **`4×6" (2-Up 6×2" strips)`**, **`4×6" (1-Up card)`**, and **`A4 Sheet`**, with cut marks & multi-ticket packing
- `src/components/WalletDrawer.tsx` — saved memories drawer + multi-select print + backup/restore
- `src/App.tsx` — studio shell, responsive Edit/Preview switch, keyboard/print actions

---

## 7. Verification Plan

1. Unit tests (`vitest`) for `src/lib/parser.ts` covering realistic BookMyShow & District text samples (cinema, concert, sports/comedy, seat list & range expansion, missing fields, INR formatting), `src/lib/storage.ts`, and sheet pagination/slot math.
2. Production build (`npm run build`) succeeds with zero TypeScript errors.
3. Visual & interactive verification in headless browser (dev/preview server) confirming:
   - Demo ticket renders crisply across all 5 styles (especially **`Poster Cinema` 6×2"**) and color themes.
   - Uploading a poster image extracts dominant tint color and updates zoom/pan framing live.
   - Editing fields updates live preview immediately.
   - Pasting BookMyShow & District text auto-fills fields accurately.
   - Print Sheet switches cleanly between **`4×6" Photo (2-Up)`**, **`4×6" Card (1-Up)`**, and **`A4 Sheet`** with accurate cut lines and pagination.
   - Split-by-seat generates individual numbered stubs cleanly across both 4×6" pairs and A4 sheets.
   - Memory Wallet save, reload persistence, delete, and multi-select print sheet work.
   - PNG export triggers cleanly without blank/clipped output (including exact `1800 × 1200 px` 4×6" print PNG).
   - Print layout media view renders ticket at real-world scale without UI chrome.

---

## 8. Calls Made by Assistant (Review & Override Any Time)

- **Product name:** `StubPress` (changeable anytime).
- **Five physical ticket styles (led by `Poster Cinema`):** Poster Cinema Stub (`6"×2"` full-bleed memorabilia style matching user reference), Vintage Cinema, Box Office Thermal, Concert & Festival Pass, Classic Keepsake Stub — each with curated palettes.
- **Physical print dimensions & paper modes:** **`4×6" Photo (2-Up `6"×2"` strips)`** (default for Poster Cinema, exports as `1800 × 1200 px` @ 300 DPI for local photo shops!), **`4×6" Photo (1-Up full card)`**, and **`A4 portrait`** (**4 strips/page** for `6"×2"` Poster Cinema, **3 stubs/page** for `172×72mm` / `178×76mm` styles, auto-paginated).
- **Auto poster tint + framing:** Client-side canvas color sampling picks a rich muted dominant tint from the uploaded movie still/poster, with manual override + zoom/pan framing + 4 title font vibes (`script`, `serif`, `condensed`, `grotesk`).
- **Per-ticket display settings:** Price visibility, source badge, QR/barcode mode, memory note visibility, and split-by-seat are stored per saved ticket so batch sheets can mix gift stubs and personal stubs.
- **Split-by-seat & unnumbered passes:** Splitting triggers for both assigned seats (`F12, F13`) and multi-quantity passes (`3 × GA Standing`); split stubs show `pricePerTicket` when available, otherwise `totalPrice` labeled `TOTAL (N)`.
- **Attribution instead of logos:** Displays clean typographic `Booked via BookMyShow` / `Booked via District` badges without copying copyrighted brand logos.
- **No full PWA/Service Worker:** Uses standard browser caching; Google Fonts (with crisp fallbacks) and Tesseract OCR language data load on demand, while manual editing, SVG/CSS rendering, and printing work offline.
