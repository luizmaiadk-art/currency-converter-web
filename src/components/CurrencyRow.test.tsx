import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CurrencyRow } from './CurrencyRow';

const usd = { code: 'USD', name: 'US Dollar', flag: '🇺🇸' };

function setup(props: Partial<React.ComponentProps<typeof CurrencyRow>> = {}) {
  const onAmountChanged = vi.fn();
  const onFocus = vi.fn();
  const onBlur = vi.fn();
  render(
    <CurrencyRow
      currency={usd}
      amount=""
      isFocused={false}
      pendingOperator={null}
      onConsumePendingOperator={() => {}}
      onAmountChanged={onAmountChanged}
      onFocus={onFocus}
      onBlur={onBlur}
      {...props}
    />,
  );
  return { onAmountChanged, onFocus, onBlur };
}

describe('CurrencyRow', () => {
  it('typing a number calls onAmountChanged with raw text', async () => {
    const { onAmountChanged } = setup();
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '100');
    expect(onAmountChanged).toHaveBeenLastCalledWith('100');
  });

  it('does not propagate while mid-expression', async () => {
    const { onAmountChanged } = setup();
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '2+3');
    // No call with mid-expression text.
    for (const call of onAmountChanged.mock.calls) {
      expect(call[0]).not.toMatch(/\+/);
    }
  });

  it('resolves expression on blur and propagates formatted result', async () => {
    const { onAmountChanged } = setup();
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '2+3');
    fireEvent.blur(input);
    expect(onAmountChanged).toHaveBeenLastCalledWith('5.00');
  });

  it('clears on first input after focusing a non-empty value', async () => {
    const { onAmountChanged, rerender } = (() => {
      const onAmountChanged = vi.fn();
      const { rerender } = render(
        <CurrencyRow
          currency={usd}
          amount="100"
          isFocused={false}
          pendingOperator={null}
          onConsumePendingOperator={() => {}}
          onAmountChanged={onAmountChanged}
          onFocus={() => {}}
          onBlur={() => {}}
        />,
      );
      return { onAmountChanged, rerender };
    })();
    rerender(
      <CurrencyRow
        currency={usd}
        amount="100"
        isFocused={true}
        pendingOperator={null}
        onConsumePendingOperator={() => {}}
        onAmountChanged={onAmountChanged}
        onFocus={() => {}}
        onBlur={() => {}}
      />,
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await userEvent.type(input, '5');
    expect(input.value).toBe('5');
  });

  it('shows symbol as a sibling when value present and not in expression', () => {
    setup({ amount: '100', isFocused: false });
    expect(screen.getByText('$')).toBeInTheDocument();
  });
});
