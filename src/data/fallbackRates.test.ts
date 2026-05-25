import { describe, it, expect } from 'vitest';
import { FALLBACK_RATES } from './fallbackRates';
import { ALL_CURRENCIES } from './currencies';

describe('fallback rates', () => {
  it('USD base is exactly 1.0', () => {
    expect(FALLBACK_RATES['USD']).toBe(1.0);
  });
  it('covers every supported currency code', () => {
    for (const c of ALL_CURRENCIES) {
      expect(FALLBACK_RATES[c.code]).toBeGreaterThan(0);
    }
  });
  it('matches specific iOS values', () => {
    expect(FALLBACK_RATES['EUR']).toBe(0.92);
    expect(FALLBACK_RATES['JPY']).toBe(149.5);
    expect(FALLBACK_RATES['IDR']).toBe(15650.0);
  });
});
