import { describe, it, expect } from 'vitest';
import {
  STYLE_META,
  STYLE_THEMES,
  DEMO_TICKETS,
  createBlankTicket,
  getTheme,
} from '../presets';

describe('presets', () => {
  it('defines all five physical ticket styles with exact millimeter specs', () => {
    const byId = Object.fromEntries(STYLE_META.map((s) => [s.id, s]));
    expect(STYLE_META).toHaveLength(5);
    expect(byId['poster-cinema']).toMatchObject({ widthMm: 152.4, heightMm: 50.8 });
    expect(byId['vintage-cinema']).toMatchObject({ widthMm: 172, heightMm: 72 });
    expect(byId['thermal-receipt']).toMatchObject({ widthMm: 172, heightMm: 72 });
    expect(byId['concert-pass']).toMatchObject({ widthMm: 178, heightMm: 76 });
    expect(byId['classic-stub']).toMatchObject({ widthMm: 172, heightMm: 72 });
  });

  it('provides at least four curated hex themes per style', () => {
    for (const meta of STYLE_META) {
      const themes = STYLE_THEMES[meta.id];
      expect(themes.length).toBeGreaterThanOrEqual(4);
      for (const theme of themes) {
        expect(theme.bg).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(theme.accent).toMatch(/^#[0-9a-fA-F]{6}$/);
      }
    }
  });

  it('includes three evocative demo tickets with artwork and display settings', () => {
    expect(DEMO_TICKETS).toHaveLength(3);
    expect(DEMO_TICKETS[0].style).toBe('poster-cinema');
    for (const demo of DEMO_TICKETS) {
      expect(demo.title.length).toBeGreaterThan(0);
      expect(demo.venue.length).toBeGreaterThan(0);
      expect(demo.bookingId.length).toBeGreaterThan(0);
      expect(demo.posterDataUrl.startsWith('data:image/svg+xml')).toBe(true);
      expect(demo.display).toBeDefined();
    }
  });

  it('creates blank tickets with category-appropriate hall labels', () => {
    expect(createBlankTicket('cinema').hallLabel).toBe('SCREEN');
    expect(createBlankTicket('concert').hallLabel).toBe('GATE');
    expect(createBlankTicket('event').hallLabel).toBe('STAND');
  });

  it('falls back cleanly when theme id is unknown', () => {
    const theme = getTheme('poster-cinema', 'does-not-exist');
    expect(theme.id).toBe(STYLE_THEMES['poster-cinema'][0].id);
  });
});
