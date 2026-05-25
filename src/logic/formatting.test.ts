import { describe, it, expect } from 'vitest';
import { formatAmount } from './formatting';

describe('formatAmount', () => {
  it('USD gets 2 decimals, trailing zeros kept', () => {
    expect(formatAmount('USD', 100)).toBe('100.00');
    expect(formatAmount('USD', 100.5)).toBe('100.50');
    expect(formatAmount('USD', 100.567)).toBe('100.57');
  });
  it('JPY/KRW/CLP/IDR/COP get 0 decimals', () => {
    expect(formatAmount('JPY', 1320.4)).toBe('1320');
    expect(formatAmount('KRW', 1320.6)).toBe('1321');
    expect(formatAmount('CLP', 950)).toBe('950');
    expect(formatAmount('IDR', 15650)).toBe('15650');
    expect(formatAmount('COP', 3950)).toBe('3950');
  });
  it('uses dot decimal regardless of host locale', () => {
    expect(formatAmount('EUR', 1.5)).toBe('1.50');
  });
});
