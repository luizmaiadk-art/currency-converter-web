import { useEffect, useState } from 'react';
import type { Currency } from '../data/currencies';

interface Props {
  open: boolean;
  availableCurrencies: Currency[];
  onAdd: (code: string) => void;
  onClose: () => void;
}

export function AddCurrencyModal({ open, availableCurrencies, onAdd, onClose }: Props) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;
  const q = query.trim().toLowerCase();
  const filtered = q
    ? availableCurrencies.filter(
        (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q),
      )
    : availableCurrencies;

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-neutral-900 rounded-xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-3 border-b border-neutral-200 dark:border-neutral-800">
          <button onClick={onClose} className="text-blue-500">Close</button>
          <h2 className="font-semibold">Add Currency</h2>
          <span className="w-12" />
        </header>
        <div className="p-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
            placeholder="Search currencies"
            className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-lg px-3 py-2 outline-none"
            autoFocus
          />
        </div>
        <ul className="flex-1 overflow-y-auto">
          {filtered.map((c) => (
            <li key={c.code}>
              <button
                type="button"
                onClick={() => {
                  onAdd(c.code);
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-left"
              >
                <span className="text-2xl">{c.flag}</span>
                <div className="flex flex-col">
                  <span className="font-semibold">{c.code}</span>
                  <span className="text-xs text-neutral-500">{c.name}</span>
                </div>
                <span className="ml-auto text-green-500 font-bold text-xl">+</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
