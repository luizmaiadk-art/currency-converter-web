import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import * as service from './services/exchangeRateService';

describe('App integration', () => {
  beforeEach(() => {
    localStorage.clear();
    service._resetForTests();
    vi.spyOn(service, 'fetchRates').mockResolvedValue({ USD: 1, EUR: 0.92, BRL: 5.75 });
  });

  it('renders default USD/EUR/BRL and converts on typing', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByLabelText('USD amount')).toBeInTheDocument());
    expect(screen.getByLabelText('EUR amount')).toBeInTheDocument();
    expect(screen.getByLabelText('BRL amount')).toBeInTheDocument();

    const usd = screen.getByLabelText('USD amount') as HTMLInputElement;
    await userEvent.click(usd);
    await userEvent.type(usd, '100');
    await waitFor(() => {
      const eur = screen.getByLabelText('EUR amount') as HTMLInputElement;
      expect(eur.value === '92.00' || screen.getByText('92.00')).toBeTruthy();
    });
  });
});
