const OPERATORS = new Set(['+', '-', '×', '÷']);

// Lexical predicate matching CurrencyRowView.swift:53-56.
// Leading '-' alone is a signed number, not an expression.
export function isExpression(text: string): boolean {
  if (!text) return false;
  const normalized = text.replace(/\*/g, '×').replace(/\//g, '÷');
  if (normalized.includes('+')) return true;
  if (normalized.includes('×')) return true;
  if (normalized.includes('÷')) return true;
  if (normalized.slice(1).includes('-')) return true;
  return false;
}

// Port of ExpressionEvaluator.evaluate in KeyboardAction.swift.
// Returns null on empty input, unparseable tokens, or division by zero.
export function evaluateExpression(input: string): number | null {
  const trimmed = input.trim().replace(/,/g, '.').replace(/\*/g, '×').replace(/\//g, '÷');
  if (trimmed.length === 0) return null;

  // Tokenize: split into numbers and operators.
  // index > 0 check preserves leading '-' inside the first number token.
  const tokens: string[] = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (OPERATORS.has(ch) && i > 0) {
      tokens.push(current);
      tokens.push(ch);
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.length > 0) tokens.push(current);

  // First pass: resolve × and ÷ left-to-right.
  const simplified: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    if (i + 1 < tokens.length && (tokens[i + 1] === '×' || tokens[i + 1] === '÷')) {
      let left = Number(tokens[i]);
      if (!Number.isFinite(left)) return null;
      while (i + 2 < tokens.length && (tokens[i + 1] === '×' || tokens[i + 1] === '÷')) {
        const op = tokens[i + 1];
        const right = Number(tokens[i + 2]);
        if (!Number.isFinite(right)) return null;
        if (op === '×') {
          left *= right;
        } else {
          if (right === 0) return null;
          left /= right;
        }
        i += 2;
      }
      simplified.push(String(left));
    } else {
      simplified.push(tokens[i]);
    }
    i += 1;
  }

  // Second pass: resolve + and -.
  if (simplified.length === 0) return null;
  const first = Number(simplified[0]);
  if (!Number.isFinite(first)) return null;
  let result = first;
  let j = 1;
  while (j < simplified.length - 1) {
    const op = simplified[j];
    const operand = Number(simplified[j + 1]);
    if (!Number.isFinite(operand)) return null;
    if (op === '+') result += operand;
    else if (op === '-') result -= operand;
    j += 2;
  }
  // Trailing operator with no operand: return null since the row strips trailing operators before calling us.
  if (simplified.length % 2 === 0) return null;
  return result;
}
