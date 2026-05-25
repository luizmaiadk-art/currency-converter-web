// Port of CurrencyConverterViewModel.convertSync (Swift).
// All rates are USD-base. Returns 0 when source rate is unusable.
export function convert(amount: number, sourceRate: number, targetRate: number): number {
  if (!(sourceRate > 0)) return 0;
  return (amount / sourceRate) * targetRate;
}
