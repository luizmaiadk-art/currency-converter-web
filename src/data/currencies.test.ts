import { describe, it, expect } from 'vitest';
import { ALL_CURRENCIES, CURRENCY_BY_CODE, NO_DECIMAL_CODES, SUFFIX_SYMBOL_CODES, CURRENCY_SYMBOLS } from './currencies';

describe('currency data', () => {
  it('has exactly 30 currencies', () => {
    expect(ALL_CURRENCIES).toHaveLength(30);
  });
  it('looks up USD by code', () => {
    expect(CURRENCY_BY_CODE['USD']).toEqual({ code: 'USD', name: 'US Dollar', flag: '🇺🇸' });
  });
  it('has all 5 no-decimal codes', () => {
    expect(NO_DECIMAL_CODES).toEqual(['JPY', 'KRW', 'CLP', 'IDR', 'COP']);
  });
  it('has all 5 suffix-symbol codes', () => {
    expect(SUFFIX_SYMBOL_CODES).toEqual(['DKK', 'SEK', 'NOK', 'CZK', 'PLN']);
  });
  it('has DKK symbol "kr." (with dot) distinct from SEK/NOK "kr"', () => {
    expect(CURRENCY_SYMBOLS['DKK']).toBe('kr.');
    expect(CURRENCY_SYMBOLS['SEK']).toBe('kr');
    expect(CURRENCY_SYMBOLS['NOK']).toBe('kr');
  });
});
