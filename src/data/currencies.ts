export interface Currency {
  code: string;
  name: string;
  flag: string;
}

export const ALL_CURRENCIES: Currency[] = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
  { code: 'BRL', name: 'Brazilian Real', flag: '🇧🇷' },
  { code: 'DKK', name: 'Danish Krone', flag: '🇩🇰' },
  { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
  { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
  { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
  { code: 'SEK', name: 'Swedish Krona', flag: '🇸🇪' },
  { code: 'NOK', name: 'Norwegian Krone', flag: '🇳🇴' },
  { code: 'MXN', name: 'Mexican Peso', flag: '🇲🇽' },
  { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
  { code: 'HKD', name: 'Hong Kong Dollar', flag: '🇭🇰' },
  { code: 'KRW', name: 'South Korean Won', flag: '🇰🇷' },
  { code: 'TRY', name: 'Turkish Lira', flag: '🇹🇷' },
  { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
  { code: 'ZAR', name: 'South African Rand', flag: '🇿🇦' },
  { code: 'PLN', name: 'Polish Zloty', flag: '🇵🇱' },
  { code: 'THB', name: 'Thai Baht', flag: '🇹🇭' },
  { code: 'IDR', name: 'Indonesian Rupiah', flag: '🇮🇩' },
  { code: 'CZK', name: 'Czech Koruna', flag: '🇨🇿' },
  { code: 'ILS', name: 'Israeli Shekel', flag: '🇮🇱' },
  { code: 'PHP', name: 'Philippine Peso', flag: '🇵🇭' },
  { code: 'CLP', name: 'Chilean Peso', flag: '🇨🇱' },
  { code: 'ARS', name: 'Argentine Peso', flag: '🇦🇷' },
  { code: 'COP', name: 'Colombian Peso', flag: '🇨🇴' },
  { code: 'PEN', name: 'Peruvian Sol', flag: '🇵🇪' },
  { code: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿' },
];

export const CURRENCY_BY_CODE: Record<string, Currency> = Object.fromEntries(
  ALL_CURRENCIES.map((c) => [c.code, c]),
);

// Codes that render with zero decimals.
export const NO_DECIMAL_CODES = ['JPY', 'KRW', 'CLP', 'IDR', 'COP'] as const;

// Codes whose symbol is rendered AFTER the value (suffix).
export const SUFFIX_SYMBOL_CODES = ['DKK', 'SEK', 'NOK', 'CZK', 'PLN'] as const;

// Hardcoded symbols ported verbatim from CurrencyRowView.swift:20-29.
// Do NOT replace with Intl.NumberFormat — locale-derived symbols diverge
// from iOS choices (e.g. "CA$", "MX$", "S/.", "kr." for DKK vs "kr" for SEK/NOK).
export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', BRL: 'R$',
  DKK: 'kr.', JPY: '¥', CAD: 'CA$', AUD: 'A$',
  CHF: 'CHF', CNY: '¥', SEK: 'kr', NOK: 'kr',
  MXN: 'MX$', SGD: 'S$', HKD: 'HK$', KRW: '₩',
  TRY: '₺', INR: '₹', ZAR: 'R', PLN: 'zł',
  THB: '฿', IDR: 'Rp', CZK: 'Kč', ILS: '₪',
  PHP: '₱', CLP: 'CLP$', ARS: 'ARS$', COP: 'COL$',
  PEN: 'S/.', NZD: 'NZ$',
};
