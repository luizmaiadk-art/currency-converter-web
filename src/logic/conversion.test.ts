import { describe, it, expect } from 'vitest';
import { convert } from './conversion';

describe('convert', () => {
  it('USD to USD is identity', () => {
    expect(convert(100, 1.0, 1.0)).toBe(100);
  });
  it('USD to EUR uses ratio', () => {
    expect(convert(100, 1.0, 0.92)).toBeCloseTo(92);
  });
  it('non-USD source divides by source rate first', () => {
    // 100 EUR -> BRL via USD: (100 / 0.92) * 5.75
    expect(convert(100, 0.92, 5.75)).toBeCloseTo((100 / 0.92) * 5.75);
  });
  it('returns 0 when source rate is non-positive', () => {
    expect(convert(100, 0, 5.75)).toBe(0);
    expect(convert(100, -1, 5.75)).toBe(0);
  });
});
