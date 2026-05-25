import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { fetchRates, _resetForTests } from './exchangeRateService';
import { FALLBACK_RATES } from '../data/fallbackRates';

describe('exchangeRateService', () => {
  beforeEach(() => {
    _resetForTests();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-25T12:00:00Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('fetches and injects USD=1', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ rates: { EUR: 0.9, BRL: 5.8 } }),
    } as Response));
    const rates = await fetchRates();
    expect(rates.EUR).toBe(0.9);
    expect(rates.BRL).toBe(5.8);
    expect(rates.USD).toBe(1);
  });

  it('returns cached rates inside 10-min TTL', async () => {
    const mock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ rates: { EUR: 0.9 } }),
    } as Response);
    vi.stubGlobal('fetch', mock);
    await fetchRates();
    vi.setSystemTime(new Date('2026-05-25T12:09:00Z')); // 9 min later
    await fetchRates();
    expect(mock).toHaveBeenCalledTimes(1);
  });

  it('refetches after TTL expires', async () => {
    const mock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ rates: { EUR: 0.9 } }),
    } as Response);
    vi.stubGlobal('fetch', mock);
    await fetchRates();
    vi.setSystemTime(new Date('2026-05-25T12:11:00Z')); // 11 min later
    await fetchRates();
    expect(mock).toHaveBeenCalledTimes(2);
  });

  it('forceRefresh bypasses cache', async () => {
    const mock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ rates: { EUR: 0.9 } }),
    } as Response);
    vi.stubGlobal('fetch', mock);
    await fetchRates();
    await fetchRates(true);
    expect(mock).toHaveBeenCalledTimes(2);
  });

  it('returns FALLBACK_RATES on network failure and does not arm cache', async () => {
    const mock = vi.fn().mockRejectedValue(new Error('network down'));
    vi.stubGlobal('fetch', mock);
    const rates = await fetchRates();
    expect(rates).toEqual(FALLBACK_RATES);
    // Next call retries immediately (no lastFetch armed).
    await fetchRates();
    expect(mock).toHaveBeenCalledTimes(2);
  });

  it('returns FALLBACK_RATES on non-2xx response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 } as Response));
    const rates = await fetchRates();
    expect(rates).toEqual(FALLBACK_RATES);
  });
});
