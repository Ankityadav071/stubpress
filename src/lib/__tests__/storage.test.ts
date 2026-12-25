import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  WALLET_STORAGE_KEY,
  loadWallet,
  saveWalletTicket,
  deleteWalletTicket,
  exportWalletJson,
  importWalletJson,
} from '../storage';
import { DEMO_TICKETS } from '../../data/presets';

describe('Memory Wallet storage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('saves, updates, loads, and deletes tickets under stubpress_wallet_v1', () => {
    const t = { ...DEMO_TICKETS[0], id: 'saved-1' };
    const saved = saveWalletTicket(t);
    expect(saved.ok).toBe(true);
    expect(loadWallet()).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem(WALLET_STORAGE_KEY) || '[]')).toHaveLength(1);

    const updated = saveWalletTicket({ ...t, title: 'Interstellar (Updated)' });
    expect(updated.ok).toBe(true);
    expect(loadWallet()).toHaveLength(1);
    expect(loadWallet()[0].title).toBe('Interstellar (Updated)');

    const removed = deleteWalletTicket('saved-1');
    expect(removed.ok).toBe(true);
    expect(loadWallet()).toHaveLength(0);
  });

  it('returns empty array safely when stored JSON is corrupted', () => {
    localStorage.setItem(WALLET_STORAGE_KEY, '{not valid json');
    expect(loadWallet()).toEqual([]);
  });

  it('returns typed error without throwing when localStorage quota is exceeded', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const err = new DOMException('Quota exceeded', 'QuotaExceededError');
      throw err;
    });
    const res = saveWalletTicket({ ...DEMO_TICKETS[0], id: 'big-ticket' });
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/storage|space|full/i);
  });

  it('round-trips JSON backup export and deduplicated import', () => {
    saveWalletTicket({ ...DEMO_TICKETS[0], id: 'w-1' });
    const json = exportWalletJson([DEMO_TICKETS[0], { ...DEMO_TICKETS[1], id: 'w-2' }]);
    const imported = importWalletJson(json);
    expect(imported.ok).toBe(true);
    expect(imported.importedCount).toBe(2);
    expect(loadWallet().map((x) => x.id)).toContain('w-1');
    expect(loadWallet().map((x) => x.id)).toContain('w-2');

    const bad = importWalletJson('nope');
    expect(bad.ok).toBe(false);
    expect(bad.error).toBeDefined();
  });
});
