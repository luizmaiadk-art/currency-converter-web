import { useEffect, useRef, useState } from 'react';
import type { Currency } from '../data/currencies';
import { CURRENCY_SYMBOLS, SUFFIX_SYMBOL_CODES, NO_DECIMAL_CODES } from '../data/currencies';
import { evaluateExpression, isExpression } from '../logic/expression';

const SUFFIX_SET = new Set<string>(SUFFIX_SYMBOL_CODES);
const NO_DECIMAL_SET = new Set<string>(NO_DECIMAL_CODES);
const OPERATOR_CHARS = new Set(['+', '-', '×', '÷', '*', '/']);

export type PendingOperator = '+' | '-' | '×' | '÷' | '=' | null;

interface Props {
  currency: Currency;
  amount: string;          // formatted text from view model
  isFocused: boolean;      // controlled by parent
  pendingOperator: PendingOperator; // from OperatorBar tap
  onConsumePendingOperator: () => void;
  onAmountChanged: (text: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onRemove?: () => void;
  isEditMode?: boolean;
}

function formatResult(code: string, n: number): string {
  return NO_DECIMAL_SET.has(code) ? n.toFixed(0) : n.toFixed(2);
}

export function CurrencyRow({
  currency,
  amount,
  isFocused,
  pendingOperator,
  onConsumePendingOperator,
  onAmountChanged,
  onFocus,
  onBlur,
  onRemove,
  isEditMode,
}: Props) {
  const [localText, setLocalText] = useState(amount);
  const [shouldClearOnInput, setShouldClearOnInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const localTextRef = useRef(localText);
  useEffect(() => { localTextRef.current = localText; }, [localText]);

  const symbol = CURRENCY_SYMBOLS[currency.code] ?? currency.code;
  const isSuffix = SUFFIX_SET.has(currency.code);
  const hasValue = localText !== '';
  const expr = isExpression(localText);

  // Sync external amount when not focused (matches iOS .onChange(of: amount)).
  useEffect(() => {
    if (!isFocused) setLocalText(amount);
  }, [amount, isFocused]);

  // Focus side-effects: when becoming focused with a value, next keystroke replaces.
  useEffect(() => {
    if (isFocused) {
      if (hasValue) setShouldClearOnInput(true);
      inputRef.current?.focus();
    } else {
      resolveExpression();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  // Handle pending operator pushed from OperatorBar.
  useEffect(() => {
    if (!isFocused || pendingOperator === null) return;
    if (pendingOperator === '=') {
      resolveExpression();
    } else {
      setShouldClearOnInput(false);
      const op = pendingOperator;
      setLocalText((prev) => {
        if (prev === '') return prev;
        const last = prev[prev.length - 1];
        if (OPERATOR_CHARS.has(last)) return prev;
        return prev + op;
      });
    }
    onConsumePendingOperator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingOperator, isFocused]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    let next = e.target.value;
    if (shouldClearOnInput && next !== '') {
      next = next.slice(-1);
      setShouldClearOnInput(false);
    }
    setLocalText(next);
    if (!isExpression(next)) {
      onAmountChanged(next.replace(',', '.'));
    }
  }

  function resolveExpression() {
    const text = localTextRef.current;
    if (!isExpression(text)) return;
    let exprText = text;
    const last = exprText[exprText.length - 1];
    if (last && OPERATOR_CHARS.has(last)) exprText = exprText.slice(0, -1);
    const result = evaluateExpression(exprText);
    if (result !== null) {
      const formatted = formatResult(currency.code, result);
      setLocalText(formatted);
      onAmountChanged(formatted);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      resolveExpression();
      inputRef.current?.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      inputRef.current?.blur();
    } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
      e.preventDefault();
      const op = e.key === '*' ? '×' : e.key === '/' ? '÷' : e.key;
      setShouldClearOnInput(false);
      setLocalText((prev) => {
        if (prev === '') return prev;
        const last = prev[prev.length - 1];
        if (OPERATOR_CHARS.has(last)) return prev;
        return prev + op;
      });
    }
  }

  return (
    <div className="flex items-center gap-3 py-2 px-3">
      <span className="text-2xl">{currency.flag}</span>
      <div className="flex flex-col">
        <span className="font-semibold">{currency.code}</span>
        <span className="text-xs text-neutral-500">{currency.name}</span>
      </div>
      <div className="ml-auto relative flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          inputMode="decimal"
          aria-label={`${currency.code} amount`}
          className={`w-32 text-right font-bold tabular-nums bg-transparent outline-none ${
            hasValue ? 'opacity-0 absolute inset-0' : ''
          }`}
          value={localText}
          placeholder="0"
          onChange={handleChange}
          onFocus={onFocus}
          onBlur={() => {
            resolveExpression();
            onBlur();
          }}
          onKeyDown={handleKeyDown}
        />
        {hasValue && (
          <span
            className="inline-flex items-baseline gap-1 cursor-text"
            onClick={() => inputRef.current?.focus()}
          >
            {!isSuffix && !expr && (
              <span className="text-neutral-500 font-bold">{symbol}</span>
            )}
            <span className={`font-bold tabular-nums ${expr ? 'text-orange-500' : ''}`}>
              {localText}
            </span>
            {isSuffix && !expr && (
              <span className="text-neutral-500 font-bold">{symbol}</span>
            )}
          </span>
        )}
        {onRemove && (
          <button
            type="button"
            aria-label={`Remove ${currency.code}`}
            onClick={onRemove}
            className={`${isEditMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus:opacity-100'} text-neutral-400 hover:text-red-500 ml-1`}
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
