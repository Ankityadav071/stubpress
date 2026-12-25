# StubPress Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **StubPress**, a warm, tactile, client-side keepsake ticket studio that turns BookMyShow and District tickets (or details typed from memory) into real-world printable physical ticket stubs — led by the viral `6"×2"` full-bleed **Poster Cinema** stub formatted for **4×6" photo prints** and **A4 cardstock sheets**.

**Architecture:** Zero-backend React 18/19 + TypeScript + Vite SPA styled with Tailwind CSS v4 and curated print-shop typography. All parsing (`pdfjs-dist` text extraction, `jsqr` QR decoding, `tesseract.js` OCR, custom heuristic parser), poster color extraction, high-DPI PNG export (`html-to-image`, including exact `1800×1200 px` 300 DPI `4×6"` photo-print PNGs), physical `mm` `@media print` imposition, and the Memory Wallet (`localStorage`) run 100% in the browser.

**Tech Stack:** Vite, React, TypeScript, Tailwind CSS v4, Lucide Icons, `qrcode`, `jsqr`, `pdfjs-dist`, `tesseract.js`, `html-to-image`, Vitest + Testing Library (`jsdom`).

**Spec:** `docs/superpowers/specs/2026-12-25-stubpress-design.md`

## Global Constraints

- **100% client-side privacy:** No server uploads, no backend APIs, no required env vars or API keys.
- **No trademarked logos:** Show plain typographic attribution (`Booked via BookMyShow`, `Booked via District`) only.
- **Exact physical print dimensions:**
  - `poster-cinema`: `152.4 × 50.8mm` (`6" × 2"`)
  - `vintage-cinema`, `thermal-receipt`, `classic-stub`: `172 × 72mm`
  - `concert-pass`: `178 × 76mm`
  - `4×6" Photo Print` (`4x6-2up` & `4x6-1up`): `152.4 × 101.6mm` (`@page { size: 152.4mm 101.6mm; margin: 0; }`, PNG export `1800 × 1200 px` @ 300 DPI)
  - `A4 Sheet` (`a4`): `210 × 297mm` portrait, `10mm` margin (`4` strips/page for `poster-cinema`, `3` stubs/page for wider styles)
- **Emotion-first craft:** Warm archival paper studio canvas (`#F4F1EA` / `#ECE8DE`), deep ink charcoal (`#1C1917`), stamp-vermilion accent (`#B91C1C`), subtle SVG paper grain textures, crisp perforations/notches, realistic lighting shadows, and warm human copy — never generic SaaS cards.
- **Per-ticket display settings:** `showSource`, `showPrice`, `codeMode`, `showMemoryNote`, and `splitSeats` live inside each `TicketData.display` object.
- **Indian ticketing locale:** Default currency `'₹'`, BookMyShow/District phrasing, cinema ratings (`U`, `U/A 13+`, `U/A 16+`, `A`), INR formatting.
- **Standard browser caching only:** No Service Worker/PWA; Google Fonts & Tesseract language data load on demand, while manual editing, rendering, and printing work cleanly offline with system fallbacks.
- **Split cap:** Safe max of `20` generated stubs per booking to prevent browser freeze.
- **File import cap:** Accept `PNG`, `JPG`, `WEBP`, `PDF` up to `20MB`.
- **Poster storage cap:** Compress uploaded poster/still images client-side (max `600px` wide JPEG for `localStorage` persistence; or crisp `1200px` working copy in memory if needed, storing compressed copy in wallet to avoid quota overflow).

## Review Focus

1. **Multi-quantity unnumbered passes (`3 × GA Standing`)** — `expandTicketStubs` must split into 3 numbered stubs (`1 OF 3`, `2 OF 3`, `3 OF 3`) even when `seats` has only 1 label (`["GA Standing"]`), and label price `TOTAL (3)` when only `totalPrice` exists.
2. **Seat range expansion & cap (`A1-A30` or `F10–F14`)** — Handle ASCII hyphen and en-dash, zero-padded seats, and cap output at `20` stubs instead of freezing the tab.
3. **Importing a new ticket over existing user edits** — `ImportPanel` must ask for confirmation before replacing a non-empty ticket so users never lose carefully typed memories or framing.
4. **Wide stubs placed on `4×6" 2-Up` print sheets** — Selecting `vintage-cinema` (`172×72mm`) or `concert-pass` (`178×76mm`) on a `4×6" 2-Up` sheet must proportionally scale into the `152.4×50.8mm` slot without clipping or overflowing the cut line.
5. **Very dark/white/monochrome uploaded poster images & `localStorage` quota exhaustion** — `extractDominantColor` must fall back gracefully to a rich printable tint when an image is pure white/black, and `storage.ts` must return a typed error instead of crashing if `localStorage` throws `QuotaExceededError`.

---

## File Structure

- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css` — build, tests, typography, theme tokens, base `@media print` reset
- `src/types/ticket.ts` — `TicketData`, `DisplaySettings`, `PrintFormat`, `TicketStyleId`, `TitleFontId`, `ExpandedStub`
- `src/data/presets.ts` — `STYLE_META`, `STYLE_THEMES`, `DEMO_TICKETS` (with rich inline SVG poster art), `createBlankTicket()`
- `src/lib/parser.ts` — `parseTicketText(text: string): ParseResult`, `expandSeatTokens(raw: string): string[]`
- `src/lib/tickets.ts` — `expandTicketStubs(ticket: TicketData): ExpandedStub[]`, `paginateStubs(stubs: ExpandedStub[], format: PrintFormat): ExpandedStub[][]`, `getStyleDimensions(style: TicketStyleId): { widthMm: number; heightMm: number }`
- `src/lib/color.ts` — `sampleDominantTint(pixels: Uint8ClampedArray): string`, `extractDominantColorFromImage(dataUrl: string): Promise<string>`, `readableInkFor(hex: string): string`, `mixTint(hex: string, amount: number): string`
- `src/lib/importers.ts` — `extractPdfText(file: File): Promise<{ text: string; isImageOnly: boolean; firstPageDataUrl?: string }>`, `decodeQrFromImage(dataUrl: string): Promise<string | null>`, `runOcr(imageSource: string | File, onProgress?: (p: OcrProgress) => void): Promise<string>`, `compressPosterImage(file: File, maxWidth?: number): Promise<string>`, `validateImportFile(file: File): string | null`
- `src/lib/storage.ts` — `loadWallet(): TicketData[]`, `saveWalletTicket(ticket: TicketData): WalletResult`, `deleteWalletTicket(id: string): WalletResult`, `exportWalletJson(tickets: TicketData[]): string`, `importWalletJson(json: string): WalletImportResult`
- `src/lib/export.ts` — `exportElementAsPng(el: HTMLElement, opts: { filename: string; pixelRatio?: number; widthPx?: number; heightPx?: number }): Promise<void>`
- `src/components/TicketPrimitives.tsx` — `DeterministicBarcode`, `TicketQrCode`, `PerforationLine`, `TicketNotches`
- `src/components/tickets/PosterCinema.tsx` — featured `6"×2"` full-bleed memorabilia stub
- `src/components/tickets/VintageCinema.tsx` — `172×72mm` cream archival cinema stub
- `src/components/tickets/ThermalReceipt.tsx` — `172×72mm` crisp box-office thermal stub
- `src/components/tickets/ConcertPass.tsx` — `178×76mm` foil-accent festival/concert pass
- `src/components/tickets/ClassicStub.tsx` — `172×72mm` minimalist museum-grade keepsake stub
- `src/components/TicketRenderer.tsx` — dispatcher honoring `TicketData` + `ExpandedStub` overrides + optional target slot fit scaling
- `src/components/ImportPanel.tsx` — drag/drop screenshot/PDF, paste text, OCR progress, compare original, demo buttons, overwrite confirmation
- `src/components/DetailsForm.tsx` — source/category toggles, adaptive fields, seats tag input, memory note, poster upload + zoom/pan sliders
- `src/components/StylePanel.tsx` — 5 style cards, title font vibe picker, auto-color + palette swatches, per-ticket keepsake toggles
- `src/components/PrintSheet.tsx` — interactive `4×6" 2-Up`, `4×6" 1-Up`, and `A4` preview + dynamic `@page` print CSS + cut lines + fill-second-slot helper
- `src/components/WalletDrawer.tsx` — slide-over saved memories drawer, search/category filter, multi-select batch print, JSON backup/restore
- `src/App.tsx` — warm studio shell, header, live stage with hover tilt, Ticket View vs Print Sheet toggle, mobile Edit/Preview switch, Print Tip popover, toast notifications

---

### Task 1: Project Scaffold, Types, Fonts & Curated Presets

**Files:**
- Create: `/home/antigravity/stubpress/package.json`
- Create: `/home/antigravity/stubpress/vite.config.ts`
- Create: `/home/antigravity/stubpress/tsconfig.json`
- Create: `/home/antigravity/stubpress/index.html`
- Create: `/home/antigravity/stubpress/src/index.css`
- Create: `/home/antigravity/stubpress/src/types/ticket.ts`
- Create: `/home/antigravity/stubpress/src/data/presets.ts`
- Test: `/home/antigravity/stubpress/src/data/__tests__/presets.test.ts`

**Interfaces:**
- Produces:
  - Types in `src/types/ticket.ts`: `TicketSource`, `TicketCategory`, `TicketStyleId`, `TitleFontId`, `CodeMode`, `PrintFormat`, `DisplaySettings`, `TicketData`, `ExpandedStub`, `StyleTheme`, `StyleMeta`
  - Exports in `src/data/presets.ts`: `STYLE_META: StyleMeta[]`, `STYLE_THEMES: Record<TicketStyleId, StyleTheme[]>`, `DEMO_TICKETS: TicketData[]`, `DEFAULT_DISPLAY: DisplaySettings`, `createBlankTicket(category?: TicketCategory): TicketData`, `getTheme(style: TicketStyleId, themeId?: string): StyleTheme`

- [ ] **Step 1: Initialize Vite + React + TS + Tailwind v4 + Vitest project in `/home/antigravity/stubpress` and install dependencies**

Run:
```bash
npm init -y && npm install react react-dom lucide-react qrcode jsqr pdfjs-dist tesseract.js html-to-image && npm install -D vite @vitejs/plugin-react @tailwindcss/vite tailwindcss typescript @types/react @types/react-dom @types/qrcode vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```
(Preserve the existing `docs/` folder in `/home/antigravity/stubpress`!)

- [ ] **Step 2: Configure `vite.config.ts`, `tsconfig.json`, `index.html`, and `src/index.css`**

- `vite.config.ts`: React plugin, Tailwind Vite plugin, Vitest config with `environment: 'jsdom'`, `globals: true`, `setupFiles: './src/test/setup.ts'`.
- `index.html`: Load Google Fonts (`Great Vibes`, `Cormorant Garamond`, `Oswald`, `Space Grotesk`, `JetBrains Mono`) and set title `StubPress — Keepsake Ticket Studio`.
- `src/index.css`: Tailwind v4 import, warm archival CSS tokens (`--studio-bg: #F4F1EA`, `--studio-mat: #EAE5D9`, `--ink: #1C1917`, `--muted: #57534E`, `--border: #D6D1C4`, `--accent: #B91C1C`), subtle drafting-mat dot grid utility, font family helper classes, subtle SVG paper grain utility, and clean `@media print` base (`-webkit-print-color-adjust: exact`, `print-color-adjust: exact`, hide `.no-print`).

- [ ] **Step 3: Write `src/types/ticket.ts` and failing test `src/data/__tests__/presets.test.ts`**

Test assertions:
- `STYLE_META` has all 5 styles (`poster-cinema`, `vintage-cinema`, `thermal-receipt`, `concert-pass`, `classic-stub`) with exact spec millimeter dimensions (`152.4×50.8`, `172×72`, `172×72`, `178×76`, `172×72`).
- Every style in `STYLE_THEMES` has at least 4 curated themes with valid hex colors.
- `DEMO_TICKETS` has 3 tickets (movie/cinema on `poster-cinema`, concert on `concert-pass` or `poster-cinema`, sports/comedy event on `vintage-cinema` or `classic-stub`), each with a non-empty `title`, `venue`, `bookingId`, `display` settings, and embedded SVG data URL poster artwork so first load immediately feels emotional and museum-grade.
- `createBlankTicket('concert')` sets `hallLabel: 'GATE'` and `category: 'concert'`; `createBlankTicket('cinema')` sets `hallLabel: 'SCREEN'`; `createBlankTicket('event')` sets `hallLabel: 'STAND'`.

- [ ] **Step 4: Run test to verify it fails**

Run: `npx vitest run src/data/__tests__/presets.test.ts`
Expected: FAIL (cannot resolve `../presets`).

- [ ] **Step 5: Implement `src/data/presets.ts` and `src/test/setup.ts`**

Include 3 richly crafted, evocative inline SVG poster artworks (a moody gothic/plum moonlit cinema illustration, a golden amber stage-lights concert illustration, and a twilight cricket stadium floodlights illustration) so demo tickets look genuinely breathtaking out of the box even before a user uploads their own still! Include warm, realistic Indian demo memories:
- Cinema: *Interstellar (Re-Release)*, `PVR: Icon, Lower Parel`, Mumbai, `IMAX 2D`, `U/A 13+`, Seats `F11, F12`, `Booked via BookMyShow`, Note: `"Still hits like the very first time."`
- Concert: *Coldplay: Music of the Spheres*, `DY Patil Stadium`, Navi Mumbai, `Gate 4`, `Standing — Zone A`, Qty `2`, `Booked via District`, Note: `"Screaming Fix You with 50,000 strangers."`
- Event: *Zakir Khan — Papa Yaar*, `Shanmukhananda Hall`, Mumbai, `Balcony`, Seat `C14`, `Booked via BookMyShow`, Note: `"Laughed until my cheeks hurt."`

- [ ] **Step 6: Run test to verify it passes and commit**

Run: `npx vitest run src/data/__tests__/presets.test.ts`
Expected: PASS.

---

### Task 2: Heuristic Parser, Split-Seat Expansion & Print Sheet Pagination

**Files:**
- Create: `/home/antigravity/stubpress/src/lib/parser.ts`
- Create: `/home/antigravity/stubpress/src/lib/tickets.ts`
- Test: `/home/antigravity/stubpress/src/lib/__tests__/parser.test.ts`
- Test: `/home/antigravity/stubpress/src/lib/__tests__/tickets.test.ts`

**Interfaces:**
- Produces in `src/lib/parser.ts`:
  - `export interface ParseResult { patch: Partial<TicketData>; detectedSource: TicketSource; detectedCategory: TicketCategory; foundFields: string[]; missingFields: string[]; confidence: 'high' | 'medium' | 'low'; }`
  - `export function expandSeatTokens(raw: string, maxStubs?: number): string[]`
  - `export function parseTicketText(rawText: string): ParseResult`
- Produces in `src/lib/tickets.ts`:
  - `export const MAX_SPLIT_STUBS = 20;`
  - `export function getStyleDimensions(style: TicketStyleId): { widthMm: number; heightMm: number }`
  - `export function expandTicketStubs(ticket: TicketData): ExpandedStub[]`
  - `export function getSheetCapacity(format: PrintFormat, style: TicketStyleId): number`
  - `export function paginateStubs(stubs: ExpandedStub[], format: PrintFormat): ExpandedStub[][]`
  - `export function formatSeatSummary(seats: string[], quantity: number): string`
  - `export function formatTicketDate(dateStr: string): string`

- [ ] **Step 1: Write failing tests in `parser.test.ts` and `tickets.test.ts`**

`parser.test.ts` assertions:
- Parses a BookMyShow cinema confirmation (`Booking ID: WMX9K2P`, `PVR: Icon, Lower Parel, Mumbai`, `SCREEN 3`, `Sat, 24 Jan 2026`, `07:30 PM`, `Hindi • IMAX 3D`, `(U/A 13+)`, `GOLD - F11, F12`, `₹1,140.00`).
- Parses a District concert confirmation (`district.in`, `Order ID: DIS-849201`, `DY Patil Stadium`, `Gate 4`, `GA Standing`, `Qty: 3`, `19:00`, `Rs. 4,500`).
- Parses a BookMyShow comedy/sports event (`Stand: East`, `Seat: B04`, `INR 999`).
- `expandSeatTokens('F10-F14')` → `['F10', 'F11', 'F12', 'F13', 'F14']`.
- `expandSeatTokens('A1–A30')` (en-dash, Review Focus #2) → capped at `20` items, ending with `'A20'`.
- `expandSeatTokens('A01-A03')` → preserves zero padding `['A01', 'A02', 'A03']`.
- Handles sparse/noisy OCR text gracefully with `confidence: 'low'` and non-empty `missingFields` without throwing.

`tickets.test.ts` assertions:
- `splitSeats: false` returns 1 stub with `splitIndex: undefined`, `seatLabel: 'F11, F12'`.
- `splitSeats: true` with `seats: ['F11', 'F12', 'F13']` returns 3 stubs labeled `1 OF 3`, `2 OF 3`, `3 OF 3`.
- `splitSeats: true` with unnumbered `seats: ['GA Standing']`, `quantity: 3`, `pricePerTicket: ''`, `totalPrice: '4,500.00'` (Review Focus #1) returns 3 stubs, each with `seatLabel: 'GA Standing'`, `splitIndex: 1..3`, `splitTotal: 3`, `displayPrice: '4,500.00'`, `displayPriceLabel: 'TOTAL (3)'`.
- `splitSeats: true` with `pricePerTicket: '450.00'` sets `displayPrice: '450.00'`, `displayPriceLabel: 'TICKET PRICE'`.
- `splitSeats: true` with `quantity: 35` caps at `MAX_SPLIT_STUBS` (`20`).
- `getSheetCapacity('4x6-2up', 'poster-cinema') === 2`, `getSheetCapacity('4x6-1up', 'poster-cinema') === 1`, `getSheetCapacity('a4', 'poster-cinema') === 4`, `getSheetCapacity('a4', 'vintage-cinema') === 3`, `getSheetCapacity('a4', 'concert-pass') === 3`.
- `paginateStubs` splits 5 `poster-cinema` stubs on `a4` into `[4, 1]` and on `4x6-2up` into `[2, 2, 1]`. Mixed-style wallet batches on `a4` use `3` if any stub on the page is a wider (`> 55mm` tall) template, `4` if all stubs on the page are `poster-cinema` (`<= 51mm`).

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/parser.test.ts src/lib/__tests__/tickets.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/parser.ts` and `src/lib/tickets.ts`**

- Keep regexes tolerant of OCR noise (e.g., `|` or `:` separators, `O`/`0` in common contexts not mutated recklessly, extra whitespace, dark-mode bullet dots).
- Ensure `parseTicketText` returns human-friendly `foundFields` labels (e.g. `Title`, `Venue`, `Date`, `Time`, `Seats`, `Booking ID`, `Amount`).

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/parser.test.ts src/lib/__tests__/tickets.test.ts`
Expected: PASS.

---

### Task 3: Importers, Dominant Poster Color Extractor & Memory Wallet Storage

**Files:**
- Create: `/home/antigravity/stubpress/src/lib/color.ts`
- Create: `/home/antigravity/stubpress/src/lib/importers.ts`
- Create: `/home/antigravity/stubpress/src/lib/storage.ts`
- Test: `/home/antigravity/stubpress/src/lib/__tests__/color.test.ts`
- Test: `/home/antigravity/stubpress/src/lib/__tests__/storage.test.ts`

**Interfaces:**
- Produces in `src/lib/color.ts`:
  - `export const DEFAULT_POSTER_TINT = '#4A2535';`
  - `export function sampleDominantTint(pixels: Uint8ClampedArray): string`
  - `export function extractDominantColorFromImage(dataUrl: string): Promise<string>`
  - `export function readableInkFor(hex: string): '#FAF7F2' | '#1C1917'`
  - `export function darkenHex(hex: string, factor?: number): string`
  - `export function hexToRgba(hex: string, alpha: number): string`
- Produces in `src/lib/importers.ts`:
  - `export interface OcrProgress { status: string; progress: number; }`
  - `export function validateImportFile(file: File): string | null`
  - `export function fileToDataUrl(file: File): Promise<string>`
  - `export function compressPosterImage(file: File, maxWidth?: number, quality?: number): Promise<string>`
  - `export function decodeQrFromImage(dataUrl: string): Promise<string | null>`
  - `export function extractPdfText(file: File): Promise<{ text: string; isImageOnly: boolean; firstPageDataUrl?: string }>`
  - `export function runOcr(source: string | File, onProgress?: (p: OcrProgress) => void): Promise<string>`
- Produces in `src/lib/storage.ts`:
  - `export const WALLET_STORAGE_KEY = 'stubpress_wallet_v1';`
  - `export interface WalletResult { ok: boolean; tickets: TicketData[]; error?: string; }`
  - `export interface WalletImportResult { ok: boolean; importedCount: number; tickets: TicketData[]; error?: string; }`
  - `export function loadWallet(): TicketData[]`
  - `export function saveWalletTicket(ticket: TicketData): WalletResult`
  - `export function deleteWalletTicket(id: string): WalletResult`
  - `export function exportWalletJson(tickets: TicketData[]): string`
  - `export function importWalletJson(json: string): WalletImportResult`

- [ ] **Step 1: Write failing tests in `color.test.ts` and `storage.test.ts`**

`color.test.ts`:
- `sampleDominantTint` picks a deep muted burgundy/plum tone from predominantly dark plum pixels.
- Pure white pixels, pure black pixels, or transparent pixels (Review Focus #5) gracefully return `DEFAULT_POSTER_TINT` (`#4A2535`).
- `readableInkFor('#1C1917') === '#FAF7F2'` and `readableInkFor('#F4F1EA') === '#1C1917'`.

`storage.test.ts`:
- Saving, updating (same `id`), loading, and deleting tickets persist under `stubpress_wallet_v1`.
- Corrupted JSON in `localStorage` returns `[]` cleanly without crashing.
- `QuotaExceededError` on `localStorage.setItem` (Review Focus #5) returns `{ ok: false, error: string, tickets }` without throwing.
- `exportWalletJson` → `importWalletJson` round-trips tickets, merges cleanly without duplicating identical IDs, and rejects malformed JSON with `{ ok: false, error }`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run src/lib/__tests__/color.test.ts src/lib/__tests__/storage.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/lib/color.ts`, `src/lib/importers.ts`, and `src/lib/storage.ts`**

- Configure `pdfjs-dist` worker cleanly for Vite (`import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`).
- Lazy-import `tesseract.js` inside `runOcr` so initial bundle stays super snappy!

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/lib/__tests__/color.test.ts src/lib/__tests__/storage.test.ts`
Expected: PASS.

---

### Task 4: Shared Physical Primitives & The 5 Keepsake Ticket Styles

**Files:**
- Create: `/home/antigravity/stubpress/src/components/TicketPrimitives.tsx`
- Create: `/home/antigravity/stubpress/src/components/tickets/PosterCinema.tsx`
- Create: `/home/antigravity/stubpress/src/components/tickets/VintageCinema.tsx`
- Create: `/home/antigravity/stubpress/src/components/tickets/ThermalReceipt.tsx`
- Create: `/home/antigravity/stubpress/src/components/tickets/ConcertPass.tsx`
- Create: `/home/antigravity/stubpress/src/components/tickets/ClassicStub.tsx`
- Create: `/home/antigravity/stubpress/src/components/TicketRenderer.tsx`
- Test: `/home/antigravity/stubpress/src/components/__tests__/TicketRenderer.test.tsx`

**Interfaces:**
- Produces in `TicketRenderer.tsx`:
  - `export interface TicketRendererProps { ticket: TicketData; stub?: ExpandedStub; fitWidthMm?: number; fitHeightMm?: number; className?: string; }`
  - `export function TicketRenderer(props: TicketRendererProps): JSX.Element`
- Each ticket component accepts `{ ticket: TicketData; stub: ExpandedStub; theme: StyleTheme; }`.

- [ ] **Step 1: Write failing test `src/components/__tests__/TicketRenderer.test.tsx`**

Test assertions:
- Renders all 5 styles (`poster-cinema`, `vintage-cinema`, `thermal-receipt`, `concert-pass`, `classic-stub`) with the ticket title, venue, and booking ID visible.
- `poster-cinema` renders `ADMIT ONE`, vertical rating label (`RATING: U/A 13+` for cinema, `GATE` / `ZONE` for concert), and applies the ticket's `titleFont` class/family.
- Respects `display.showPrice = false` (no `₹` price text rendered).
- Respects `display.showSource = false` (no `BookMyShow` / `District` attribution text rendered).
- Respects `display.showMemoryNote = true` vs `false`.
- Respects `display.codeMode = 'none'` (no barcode/QR element rendered).
- Displays split badge (`1 OF 3`) and `TOTAL (3)` when rendering an expanded split stub.
- Scales proportionally when `fitWidthMm={152.4} fitHeightMm={50.8}` is passed for a wider `vintage-cinema` ticket (Review Focus #4).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/TicketRenderer.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Build `TicketPrimitives.tsx`, all 5 tactile ticket components, and `TicketRenderer.tsx`**

Craft each style like a physical print artifact — real paper warmth, optical typography, crisp hairline perforations, zero SaaS boxiness:
- **`PosterCinema.tsx` (`152.4×50.8mm` — the emotional centerpiece!):**
  - Left `15px` vertical rail: `ADMIT ONE` rotated cleanly, tinted edge.
  - Main full-bleed poster canvas (`object-cover` with `scale(posterZoom)` and `translate(posterOffsetX%, posterOffsetY%)`), rich vignette tinted with `posterTint` (or theme fallback), top micro-bar (`VENUE • HALL • SEAT`), sweeping evocative movie title in chosen vibe font (`Great Vibes` script, `Cormorant Garamond` serif, `Oswald` condensed, or `Space Grotesk` grotesk) with delicate drop shadow for effortless legibility over any still.
  - Vertical rotated divider bar: `RATING: U/A 13+` (or `GATE: 4` / `STAND: EAST` for concerts/events).
  - Subtle notched semicircle punch-outs + dashed perforation seam separating the tear-off right stub.
  - Right tear-off stub continuing a softly brightened/frosted tinted slice of the same poster artwork, neatly stacking `TICKET PRICE` (or `TOTAL (N)`), `DATE ISSUED`, `SHOWTIME`, `SEAT`, `BOOKING ID`, and optional crisp compact QR/barcode.
  - Subtle footer memory note strip when enabled (`"Still hits like the very first time."`).
- **`VintageCinema.tsx` (`172×72mm`):** Warm cotton-paper grain, double ornamental border, classic notched side punch-outs, rubber-stamp circular seal (`MEMORY STUB`), tear-off stub with vertical barcode.
- **`ThermalReceipt.tsx` (`172×72mm`):** Authentic Indian multiplex box-office receipt-stub hierarchy, monospace grid, dashed horizontal rules, bold `SCREEN / ROW / SEAT`, tear line + barcode.
- **`ConcertPass.tsx` (`178×76mm`):** Rich dark collector pass with faded poster backdrop blend, subtle foil-gradient accent strip, crisp `GATE / ZONE / DATE` chips, edition counter (`NO. 01 / 02`), QR stub.
- **`ClassicStub.tsx` (`172×72mm`):** Minimalist museum-grade archival stub, crisp hairline perforation, colored vertical edge tab, editorial grid, optional memory note band.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/TicketRenderer.test.tsx`
Expected: PASS.

---

### Task 5: Studio Control Panels (`ImportPanel`, `DetailsForm`, `StylePanel`)

**Files:**
- Create: `/home/antigravity/stubpress/src/components/ImportPanel.tsx`
- Create: `/home/antigravity/stubpress/src/components/DetailsForm.tsx`
- Create: `/home/antigravity/stubpress/src/components/StylePanel.tsx`
- Test: `/home/antigravity/stubpress/src/components/__tests__/StudioPanels.test.tsx`

**Interfaces:**
- `ImportPanel`: `{ hasExistingContent: boolean; onApplyImport: (patch: Partial<TicketData>, meta: { sourceImageUrl?: string; foundCount: number; missingFields: string[]; detectedSource: TicketSource; detectedQr: boolean }) => void; onLoadDemo: (demo: TicketData) => void; originalPreviewUrl?: string | null; }`
- `DetailsForm`: `{ ticket: TicketData; onChange: (patch: Partial<TicketData>) => void; onPosterUploaded: (dataUrl: string, sampledTint: string) => void; }`
- `StylePanel`: `{ ticket: TicketData; onChange: (patch: Partial<TicketData>) => void; onDisplayChange: (patch: Partial<DisplaySettings>) => void; }`

- [ ] **Step 1: Write failing test `src/components/__tests__/StudioPanels.test.tsx`**

Assertions:
- `DetailsForm` adapts labels when switching category: `cinema` → `Screen / Audi` & `Certification / Rating`; `concert` → `Entry Gate` & `Zone / Phase`; `event` → `Stand / Section` & `Entry / Detail`.
- `DetailsForm` updates `title` and `seats` via `onChange`.
- `ImportPanel` parses pasted BookMyShow text and calls `onApplyImport` immediately when `hasExistingContent` is `false`.
- When `hasExistingContent` is `true` (Review Focus #3), pasting text shows an inline confirmation prompt ("Replace current ticket details?") instead of silently overwriting.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/StudioPanels.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `ImportPanel.tsx`, `DetailsForm.tsx`, and `StylePanel.tsx`**

Keep the tone warm, calm, and tactile (like a boutique print workshop, zero cluttered enterprise form energy):
- `ImportPanel`: Soft dashed dropzone ("Drop your BookMyShow or District screenshot or PDF"), paste-text box, OCR progress bar with friendly status copy, collapsible "Compare with original" image preview, inline overwrite confirmation bar, and 3 quick demo memory pills (*Interstellar*, *Coldplay*, *Zakir Khan*).
- `DetailsForm`: Clean grouped inputs for Source, Category, Title/Subtitle, Venue/City, Date/Time, adaptive Hall/Section/Format/Rating fields, Seats input + Quantity stepper, Booking ID, Currency/Price per ticket/Total, Memory Note ("Write a little note you'll smile at in 5 years..."), and **Poster / Movie Still upload** with live **Zoom**, **Horizontal Pan**, and **Vertical Pan** sliders (plus "Remove artwork" button).
- `StylePanel`: 5 crisp tactile mini style cards led by **Poster Cinema (6"×2")**, **Title Font Vibe** pills (`Script`, `Serif`, `Condensed`, `Grotesk`), **Auto from Poster** color swatch + curated palette swatches + custom hex picker, and clean toggle rows for *Split seats into separate tickets*, *Show ticket price*, *Show BookMyShow/District line*, *Show memory note*, and *Code style (Barcode / QR / Both / None)*.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/StudioPanels.test.tsx`
Expected: PASS.

---

### Task 6: Print Sheet Engine (`4×6"` & `A4`), 300 DPI Exporter & Memory Wallet Drawer

**Files:**
- Create: `/home/antigravity/stubpress/src/lib/export.ts`
- Create: `/home/antigravity/stubpress/src/components/PrintSheet.tsx`
- Create: `/home/antigravity/stubpress/src/components/WalletDrawer.tsx`
- Test: `/home/antigravity/stubpress/src/components/__tests__/PrintSheet.test.tsx`

**Interfaces:**
- Produces in `src/lib/export.ts`:
  - `export function exportNodeAsPng(node: HTMLElement, options: { filename: string; pixelRatio?: number; width?: number; height?: number; backgroundColor?: string }): Promise<void>`
  - `export function slugifyFilename(title: string): string`
- Produces in `PrintSheet.tsx`:
  - `export interface PrintSheetItem { key: string; ticket: TicketData; stub: ExpandedStub; }`
  - `export interface PrintSheetProps { items: PrintSheetItem[]; format: PrintFormat; onFormatChange: (fmt: PrintFormat) => void; showCutMarks: boolean; onToggleCutMarks: () => void; onDuplicateForSecondSlot?: () => void; onPickSecondFromWallet?: () => void; sheetRef?: React.RefObject<HTMLDivElement | null>; firstPageRef?: React.RefObject<HTMLDivElement | null>; }`
- Produces in `WalletDrawer.tsx`:
  - `export interface WalletDrawerProps { open: boolean; tickets: TicketData[]; selectedPrintIds: string[]; onClose: () => void; onEdit: (ticket: TicketData) => void; onDuplicate: (ticket: TicketData) => void; onDelete: (id: string) => void; onToggleSelectPrint: (id: string) => void; onBatchPrint: () => void; onImportJson: (json: string) => WalletImportResult; }`

- [ ] **Step 1: Write failing test `src/components/__tests__/PrintSheet.test.tsx`**

Assertions:
- In `4x6-2up` mode with 1 stub, renders 1 physical `152.4×101.6mm` page, the ticket, the dashed center cut line (when `showCutMarks` is true), AND the helpful empty bottom-slot actions (*Duplicate to fill slot* / *Pick 2nd from Wallet*).
- In `4x6-2up` mode with 3 stubs, renders 2 paginated `4×6"` pages (2 stubs + 1 stub).
- In `a4` mode with 5 `poster-cinema` stubs, renders 2 A4 pages (4 stubs + 1 stub).
- In `a4` mode with 4 `vintage-cinema` stubs, renders 2 A4 pages (3 stubs + 1 stub).
- Clicking format pills switches between `4x6-2up`, `4x6-1up`, and `a4`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/__tests__/PrintSheet.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement `export.ts`, `PrintSheet.tsx`, and `WalletDrawer.tsx`**

- `PrintSheet.tsx` dynamically injects a crisp `<style id="stubpress-page-size">` tag matching the active `PrintFormat` (`@page { size: 152.4mm 101.6mm; margin: 0; }` for 4×6", `@page { size: A4 portrait; margin: 10mm; }` for A4) so clicking **Print / Save PDF** prints at *true physical size*!
- Expose `firstPageRef` pointing to the exact `4×6"` (`152.4×101.6mm`) sheet node so clicking **Download 4×6" Print PNG** renders a razor-sharp **exact `1800 × 1200 px` (300 DPI)** photo-lab-ready PNG!
- On `4x6-2up` mode, place two `152.4×50.8mm` slots edge-to-edge with a subtle hairline dashed cut line along `y = 50.8mm`. Non-`poster-cinema` wider styles are passed `fitWidthMm={152.4} fitHeightMm={50.8}` so they scale cleanly with zero clipping.
- `WalletDrawer.tsx`: Slide-over drawer styled like a wooden/linen keepsake shoebox — search bar, category pills (`All`, `Cinema`, `Concert`, `Events`), miniature ticket cards, checkboxes to **Batch Print** multiple saved memories onto shared 4×6" pairs or A4 sheets, and **Export / Import Backup JSON**.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/__tests__/PrintSheet.test.tsx`
Expected: PASS.

---

### Task 7: Studio Shell (`App.tsx`), Emotional Polish, Build & Live Browser Verification

**Files:**
- Modify: `/home/antigravity/stubpress/src/main.tsx`
- Create: `/home/antigravity/stubpress/src/App.tsx`

- [ ] **Step 1: Wire `App.tsx` with the complete warm archival Craft Studio**

Features to wire:
- Compact header: `StubPress` serif wordmark + subtle tagline `turn tickets into keepsakes`, **Memory Wallet** button with count badge, **Import** shortcut, and **Print** button.
- Desktop 2-column layout: scrollable left Control Studio (`Import` / `Details` / `Style` clean tabs with crisp active underline) + calm drafting-mat Right Live Stage.
- Mobile/narrow segmented toggle (`Edit` / `Preview`) with sticky bottom quick-action bar.
- Live Stage top bar: **Ticket View** vs **Print Sheet** switcher + subtle **Printing Tip** popover tailored to the active format (4×6" photo shop tip vs A4 cardstock tip) + batch banner when printing selected memories from Wallet.
- Subtle tactile physical elevation & gentle pointer hover-tilt on the single Ticket View preview (disabled during print!).
- Stage bottom action bar: **Save to Wallet** (updates existing ticket or saves new copy with warm toast feedback), **Download PNG** (stub PNG in Ticket View; exact **300 DPI `1800×1200 px` `4×6"` PNG** in 4×6" Print Sheet mode; high-DPI sheet PNG in A4 mode!), **Print / Save PDF** (`window.print()`).
- Initial load opens straight onto the *Interstellar* **`Poster Cinema` (`6"×2"`)** demo stub so the very first frame immediately hits emotionally!
- Support *"Pick 2nd ticket from Wallet"* directly from `4×6" 2-Up` mode.
- Keyboard shortcut `Cmd/Ctrl + P` prints smoothly.
- Subtle error/status toasts (`Saved to your Memory Wallet`, `Exported 4×6" print PNG (1800×1200 px)`, etc.).

- [ ] **Step 2: Run full unit test suite & TypeScript production build**

Run:
```bash
npx vitest run && npx tsc --noEmit && npm run build
```
Expected: All Vitest tests PASS, zero TypeScript errors, clean Vite production build in `dist/`.

- [ ] **Step 3: Visually inspect the live app in headless browser via `browser` subagent**

Start Vite preview/dev server as a daemon (`npm run preview -- --port 4173 --host 127.0.0.1` with `IsDaemon: true`), verify:
1. Initial hero `Poster Cinema` `6"×2"` ticket aesthetic, typography, paper studio warmth, zero overflow/clipping.
2. Switching through all 5 styles (`Poster Cinema`, `Vintage Cinema`, `Box Office Thermal`, `Concert Pass`, `Classic Stub`).
3. Switching to **Print Sheet** (`4×6" 2-Up`, `4×6" 1-Up`, `A4 Sheet`) and checking cut lines & scaling.
4. Pasting a BookMyShow ticket confirmation and verifying live auto-fill updates the stub.
5. Saving to **Memory Wallet** and opening the drawer.
6. Mobile viewport check (`390×844`) for clean Edit/Preview toggle.
Fix any visual flaw immediately, rebuild, and re-verify!

- [ ] **Step 4: Summarize cleanly for the user (and offer Google Cloud hosting once if appropriate)**

Remember: since this is a static client-side keepsake app with no login/backend requested, only after finishing and verifying the runnable app we can offer hosting once (per plugin guideline). Keep the summary warm, concise, and clear.
