import { FALLBACK_RATES } from '../data/fallbackRates';

const RATES_URL = 'https://api.frankfurter.dev/v1/latest?base=USD';
const TTL_MS = 600_000; // 10 minutes

let cachedRates: Record<string, number> = { ...FALLBACK_RATES };
let lastFetch: number | null = null;

export async function fetchRates(forceRefresh = false): Promise<Record<string, number>> {
  if (!forceRefresh && lastFetch !== null && Date.now() - lastFetch < TTL_MS) {
    return cachedRates;
  }
  try {
    const resp = await fetch(RATES_URL);
    if (!resp.ok) return FALLBACK_RATES;
    const data = (await resp.json()) as { rates: Record<string, number> };
    const next: Record<string, number> = { ...data.rates, USD: 1 };
    cachedRates = next;
    lastFetch = Date.now();
    return next;
  } catch {
    // On failure, return fallback and leave lastFetch unchanged so the next call retries.
    return FALLBACK_RATES;
  }
}

// Test-only reset hook.
export function _resetForTests() {
  cachedRates = { ...FALLBACK_RATES };
  lastFetch = null;
}
