import { NO_DECIMAL_CODES } from '../data/currencies';

const NO_DECIMAL_SET = new Set<string>(NO_DECIMAL_CODES);

// Port of CurrencyConverterViewModel.formatAmount.
// Always uses "." as decimal separator. Keeps trailing zeros.
export function formatAmount(code: string, amount: number): string {
  const digits = NO_DECIMAL_SET.has(code) ? 0 : 2;
  return amount.toFixed(digits);
}
