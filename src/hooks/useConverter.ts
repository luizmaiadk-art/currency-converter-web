import { useCallback, useEffect, useState } from 'react';
import { FALLBACK_RATES } from '../data/fallbackRates';
import { fetchRates } from '../services/exchangeRateService';
import { convert } from '../logic/conversion';
import { formatAmount } from '../logic/formatting';
import { useSelectedCurrencies } from './useSelectedCurrencies';

type Amounts = Record<string, string>;

export function useConverter() {
  const selected = useSelectedCurrencies();
  // Seed synchronously so first render can already convert (iOS parity).
  const [rates, setRates] = useState<Record<string, number>>(() => ({ ...FALLBACK_RATES }));
  const [amounts, setAmounts] = useState<Amounts>({});
  const [isLoading, setIsLoading] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);

  const propagate = useCallback(
    (sourceCode: string, value: number, codes: string[], ratesNow: Record<string, number>): Amounts => {
      const next: Amounts = {};
      for (const code of codes) {
        if (code === sourceCode) continue;
        const converted = convert(value, ratesNow[sourceCode] ?? 0, ratesNow[code] ?? 0);
        next[code] = formatAmount(code, converted);
      }
      return next;
    },
    [],
  );

  const setAmount = useCallback(
    (code: string, raw: string) => {
      setEditingCode(code);
      setAmounts((prev) => {
        const next: Amounts = { ...prev, [code]: raw };
        if (raw === '') {
          for (const c of selected.codes) if (c !== code) next[c] = '';
          return next;
        }
        const value = Number(raw);
        if (!Number.isFinite(value)) return next;
        Object.assign(next, propagate(code, value, selected.codes, rates));
        return next;
      });
    },
    [rates, selected.codes, propagate],
  );

  const refreshRates = useCallback(async () => {
    setIsLoading(true);
    try {
      const next = await fetchRates(true);
      setRates(next);
      // If currently editing a numeric value, re-derive other rows with the new rates.
      setAmounts((prev) => {
        if (!editingCode) return prev;
        const text = prev[editingCode];
        if (!text) return prev;
        const value = Number(text);
        if (!Number.isFinite(value)) return prev;
        return { ...prev, ...propagate(editingCode, value, selected.codes, next) };
      });
    } finally {
      setIsLoading(false);
    }
  }, [editingCode, selected.codes, propagate]);

  // Initial fetch.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const next = await fetchRates();
        if (!cancelled) setRates(next);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const addCurrency = useCallback(
    (code: string) => {
      selected.add(code);
      if (editingCode) {
        const text = amounts[editingCode];
        if (text) {
          const value = Number(text);
          if (Number.isFinite(value)) {
            const converted = convert(value, rates[editingCode] ?? 0, rates[code] ?? 0);
            setAmounts((prev) => ({ ...prev, [code]: formatAmount(code, converted) }));
          }
        }
      }
    },
    [selected, editingCode, amounts, rates],
  );

  const removeCurrency = useCallback(
    (code: string) => {
      selected.remove(code);
      setAmounts((prev) => {
        const next = { ...prev };
        delete next[code];
        return next;
      });
      setEditingCode((prev) => (prev === code ? null : prev));
    },
    [selected],
  );

  const reorder = useCallback((from: number, to: number) => selected.reorder(from, to), [selected]);

  const focus = useCallback((code: string) => setEditingCode(code), []);
  const blur = useCallback(() => setEditingCode(null), []);

  return {
    selectedCodes: selected.codes,
    rates,
    amounts,
    isLoading,
    editingCode,
    setAmount,
    addCurrency,
    removeCurrency,
    reorder,
    refreshRates,
    focus,
    blur,
  };
}
