# StubPress

> Turn your BookMyShow and District tickets into real-world keepsakes you can hold.

Digital ticket apps leave us with plain QR screenshots instead of the physical stubs people used to tuck into journals, frame on desks, or keep in a shoebox. **StubPress** turns digital bookings — or details typed from memory — into tactile, printable physical ticket stubs.

Everything runs **100% in your browser**. Your screenshots, PDFs, and booking codes never leave your device.

## Highlights

- **Poster Cinema (`6" × 2"`)** — full-bleed movie still or poster artwork with zoom & pan framing, automatic dominant color tint extraction, vertical `ADMIT ONE` edge, switchable title font moods (`Script`, `Serif`, `Poster`, `Modern`), vertical `RATING` / `GATE` / `STAND` divider, and a frosted translucent tear-off stub.
- **Five physical ticket styles** — *Poster Cinema*, *Vintage Cinema*, *Box Office*, *Concert Pass*, and *Archival Stub*, each with curated ink/paper palettes.
- **Import from BookMyShow & District** — drop a screenshot (in-browser OCR + QR decode), drop a PDF (instant text extraction with OCR fallback for scanned PDFs), paste confirmation SMS/WhatsApp text, or type old memories from scratch.
- **Real-world printing & photo-shop export**:
  - **4×6" Photo Print (2 strips)** — two `6" × 2"` tickets stacked edge-to-edge with a center dashed cut line. Exports as an exact **300 DPI `1800 × 1200 px` PNG** ready for any local photo shop or kiosk.
  - **4×6" Card** — single full-frame keepsake card with a trim guide.
  - **A4 Sheet** — 4 strips/page for `6" × 2"` Poster Cinema or 3 stubs/page for wider styles, with cut marks and automatic pagination.
- **Private Memory Wallet** — saves stubs locally in `localStorage` (`stubpress_wallet_v1`) with search, category filters, batch printing, and JSON backup/restore.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

```bash
npm test          # Run Vitest unit & component tests
npm run build     # Type-check and build production bundle into dist/
npm run preview   # Preview the production build locally
```

## Tech Stack

React · TypeScript · Vite · Tailwind CSS v4 · `pdfjs-dist` · `tesseract.js` · `jsqr` · `qrcode` · `html-to-image` · Vitest

---

*Built for preserving memories, not replacing venue scanners. BookMyShow and District appear strictly as optional typographic attribution.*
