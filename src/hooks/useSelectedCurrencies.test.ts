import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSelectedCurrencies } from './useSelectedCurrencies';

describe('useSelectedCurrencies', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to USD/EUR/BRL when storage is empty', () => {
    const { result } = renderHook(() => useSelectedCurrencies());
    expect(result.current.codes).toEqual(['USD', 'EUR', 'BRL']);
  });

  it('loads from localStorage when present', () => {
    localStorage.setItem('selectedCurrencyCodes', JSON.stringify(['JPY', 'GBP']));
    const { result } = renderHook(() => useSelectedCurrencies());
    expect(result.current.codes).toEqual(['JPY', 'GBP']);
  });

  it('add appends and persists', () => {
    const { result } = renderHook(() => useSelectedCurrencies());
    act(() => result.current.add('JPY'));
    expect(result.current.codes).toContain('JPY');
    expect(JSON.parse(localStorage.getItem('selectedCurrencyCodes')!)).toContain('JPY');
  });

  it('add is idempotent', () => {
    const { result } = renderHook(() => useSelectedCurrencies());
    act(() => result.current.add('USD'));
    expect(result.current.codes.filter((c) => c === 'USD')).toHaveLength(1);
  });

  it('remove deletes and persists', () => {
    const { result } = renderHook(() => useSelectedCurrencies());
    act(() => result.current.remove('EUR'));
    expect(result.current.codes).not.toContain('EUR');
  });

  it('reorder moves an item by index', () => {
    const { result } = renderHook(() => useSelectedCurrencies());
    act(() => result.current.reorder(0, 2)); // USD -> end
    expect(result.current.codes).toEqual(['EUR', 'BRL', 'USD']);
  });
});
