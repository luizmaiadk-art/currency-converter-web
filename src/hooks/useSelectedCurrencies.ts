import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'selectedCurrencyCodes';
const DEFAULTS = ['USD', 'EUR', 'BRL'];

function loadInitial(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULTS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string') && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // fall through to defaults
  }
  return [...DEFAULTS];
}

export function useSelectedCurrencies() {
  const [codes, setCodes] = useState<string[]>(loadInitial);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(codes));
  }, [codes]);

  const add = useCallback((code: string) => {
    setCodes((prev) => (prev.includes(code) ? prev : [...prev, code]));
  }, []);

  const remove = useCallback((code: string) => {
    setCodes((prev) => prev.filter((c) => c !== code));
  }, []);

  const reorder = useCallback((from: number, to: number) => {
    setCodes((prev) => {
      if (from === to || from < 0 || from >= prev.length || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  return { codes, add, remove, reorder };
}
