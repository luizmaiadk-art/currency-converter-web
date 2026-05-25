import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useConverter } from './useConverter';
import * as service from '../services/exchangeRateService';

describe('useConverter', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    service._resetForTests();
  });

  it('initializes rates synchronously to fallback (no flash of un-convertible UI)', () => {
    vi.spyOn(service, 'fetchRates').mockResolvedValue({ USD: 1, EUR: 0.92, BRL: 5.75 });
    const { result } = renderHook(() => useConverter());
    expect(result.current.rates.USD).toBe(1);
    expect(result.current.rates.EUR).toBeGreaterThan(0);
  });

  it('setAmount propagates converted values to other codes', () => {
    vi.spyOn(service, 'fetchRates').mockResolvedValue({ USD: 1, EUR: 0.92, BRL: 5.75 });
    const { result } = renderHook(() => useConverter());
    act(() => result.current.setAmount('USD', '100'));
    expect(result.current.amounts.EUR).toBe('92.00');
    expect(result.current.amounts.BRL).toBe('575.00');
    expect(result.current.amounts.USD).toBe('100');
  });

  it('empty setAmount clears other rows', () => {
    vi.spyOn(service, 'fetchRates').mockResolvedValue({ USD: 1, EUR: 0.92, BRL: 5.75 });
    const { result } = renderHook(() => useConverter());
    act(() => result.current.setAmount('USD', '100'));
    act(() => result.current.setAmount('USD', ''));
    expect(result.current.amounts.EUR).toBe('');
    expect(result.current.amounts.BRL).toBe('');
  });

  it('re-converts editing field on refreshRates', async () => {
    const spy = vi.spyOn(service, 'fetchRates')
      .mockResolvedValueOnce({ USD: 1, EUR: 0.92, BRL: 5.75 })
      .mockResolvedValueOnce({ USD: 1, EUR: 0.50, BRL: 5.75 });
    const { result } = renderHook(() => useConverter());
    await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));
    act(() => result.current.focus('USD'));
    act(() => result.current.setAmount('USD', '100'));
    await act(async () => {
      await result.current.refreshRates();
    });
    expect(result.current.amounts.EUR).toBe('50.00');
  });

  it('addCurrency converts immediately if editing', () => {
    vi.spyOn(service, 'fetchRates').mockResolvedValue({ USD: 1, EUR: 0.92, BRL: 5.75, JPY: 149.5 });
    const { result } = renderHook(() => useConverter());
    act(() => result.current.setAmount('USD', '100'));
    act(() => result.current.focus('USD'));
    act(() => result.current.addCurrency('JPY'));
    expect(result.current.amounts.JPY).toBe('14950');
  });

  it('removeCurrency clears its amount and unfocuses if needed', () => {
    vi.spyOn(service, 'fetchRates').mockResolvedValue({ USD: 1, EUR: 0.92, BRL: 5.75 });
    const { result } = renderHook(() => useConverter());
    act(() => result.current.focus('EUR'));
    act(() => result.current.removeCurrency('EUR'));
    expect(result.current.amounts.EUR).toBeUndefined();
    expect(result.current.editingCode).toBeNull();
  });
});
