import { describe, it, expect } from 'vitest';
import { evaluateExpression, isExpression } from './expression';

describe('evaluateExpression', () => {
  it('passes through single numbers', () => {
    expect(evaluateExpression('42')).toBe(42);
    expect(evaluateExpression('42.5')).toBe(42.5);
  });
  it('accepts comma as decimal separator', () => {
    expect(evaluateExpression('42,5')).toBe(42.5);
  });
  it('honors × and ÷ precedence over + and -', () => {
    expect(evaluateExpression('2+3×4')).toBe(14);
    expect(evaluateExpression('2+3*4')).toBe(14);
    expect(evaluateExpression('10-6÷2')).toBe(7);
  });
  it('accepts ASCII * and / as aliases', () => {
    expect(evaluateExpression('6/2')).toBe(3);
    expect(evaluateExpression('6*2')).toBe(12);
  });
  it('chains × and ÷ left-to-right', () => {
    expect(evaluateExpression('8÷2×3')).toBe(12);
  });
  it('returns null on division by zero', () => {
    expect(evaluateExpression('10÷0')).toBeNull();
    expect(evaluateExpression('10/0')).toBeNull();
  });
  it('returns null on empty input', () => {
    expect(evaluateExpression('')).toBeNull();
    expect(evaluateExpression('   ')).toBeNull();
  });
  it('treats trailing operator gracefully (drops it)', () => {
    expect(evaluateExpression('5+')).toBeNull();
  });
  it('handles a leading minus as a signed number', () => {
    expect(evaluateExpression('-5')).toBe(-5);
    expect(evaluateExpression('-5+10')).toBe(5);
  });
});

describe('isExpression', () => {
  it('is false for plain numbers', () => {
    expect(isExpression('42')).toBe(false);
    expect(isExpression('42.5')).toBe(false);
    expect(isExpression('')).toBe(false);
  });
  it('is false for leading minus only (signed number)', () => {
    expect(isExpression('-5')).toBe(false);
  });
  it('is true if + present', () => {
    expect(isExpression('1+')).toBe(true);
    expect(isExpression('1+2')).toBe(true);
  });
  it('is true if × or ÷ present (or ASCII aliases)', () => {
    expect(isExpression('2×3')).toBe(true);
    expect(isExpression('2*3')).toBe(true);
    expect(isExpression('6÷2')).toBe(true);
    expect(isExpression('6/2')).toBe(true);
  });
  it('is true if - present after position 0', () => {
    expect(isExpression('5-3')).toBe(true);
    expect(isExpression('-5-3')).toBe(true);
  });
});
