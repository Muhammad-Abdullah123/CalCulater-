/**
 * CALCIFY — Safe Mathematical Expression Parser & Calculator State Utilities
 *
 * Uses a strict tokenizer and recursive-descent parser (no eval / no Function).
 * Supports +, −, ×, ÷, parentheses, unary negation, decimals, and contextual %.
 */

export const DISPLAY_TO_ASCII_OP = {
  '×': '*',
  '÷': '/',
  '−': '-',
  '–': '-',
  '+': '+',
  '*': '*',
  '/': '/',
  '-': '-',
};

export const ASCII_TO_DISPLAY_OP = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

export const OPERATOR_CHARS = ['+', '-', '*', '/'];

/**
 * Normalize display symbols and whitespace into canonical ASCII expression tokens.
 * @param {string} expr
 * @returns {string}
 */
export function normalizeExpression(expr) {
  return String(expr ?? '')
    .replace(/,/g, '')
    .replace(/[×xX]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–]/g, '-')
    .trim();
}

/**
 * Convert an expression containing ASCII operators into display-friendly symbols.
 * @param {string} expr
 * @returns {string}
 */
export function toDisplayExpression(expr) {
  return String(expr ?? '')
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');
}

/**
 * Tokenize a normalized arithmetic expression.
 * @param {string} raw
 * @returns {{ ok: true, tokens: Array<{ type: string, value: string | number, isPercent?: boolean }> } | { ok: false, code: string, message: string }}
 */
export function tokenize(raw) {
  const input = normalizeExpression(raw);
  if (!input) {
    return { ok: false, code: 'EMPTY', message: 'Empty expression' };
  }

  /** @type {Array<{ type: string, value: string | number, isPercent?: boolean }>} */
  const tokens = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Number literal (integer or decimal, optional trailing %)
    if (/[0-9.]/.test(ch)) {
      let start = i;
      let dotCount = 0;
      while (i < input.length && /[0-9.]/.test(input[i])) {
        if (input[i] === '.') {
          dotCount += 1;
          if (dotCount > 1) {
            return {
              ok: false,
              code: 'INVALID_EXPR',
              message: 'Invalid number format',
            };
          }
        }
        i += 1;
      }

      const numStr = input.slice(start, i);
      if (numStr === '.') {
        return {
          ok: false,
          code: 'INVALID_EXPR',
          message: 'Invalid number format',
        };
      }

      const numVal = Number(numStr);
      if (!Number.isFinite(numVal)) {
        return {
          ok: false,
          code: 'OVERFLOW',
          message: 'Number is too large',
        };
      }

      let isPercent = false;
      if (input[i] === '%') {
        isPercent = true;
        i += 1;
      }

      tokens.push({ type: 'NUMBER', value: numVal, isPercent });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ type: 'OP', value: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i += 1;
      continue;
    }

    if (ch === '%') {
      // Allow % immediately after a closing paren by attaching operator token
      const prev = tokens[tokens.length - 1];
      if (prev && prev.type === 'RPAREN') {
        tokens.push({ type: 'POSTFIX_PERCENT', value: '%' });
        i += 1;
        continue;
      }
      return {
        ok: false,
        code: 'INVALID_EXPR',
        message: 'Invalid expression',
      };
    }

    return {
      ok: false,
      code: 'INVALID_EXPR',
      message: 'Invalid character in expression',
    };
  }

  return { ok: true, tokens };
}

/**
 * Clean IEEE-754 floating-point artifacts (e.g., 0.1 + 0.2 -> 0.3).
 * @param {number} value
 * @returns {number}
 */
export function normalizeFloat(value) {
  if (!Number.isFinite(value)) return value;
  if (value === 0 || Math.abs(value) < 1e-13) return 0;

  const rounded = parseFloat(value.toPrecision(12));
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Evaluate a mathematical expression safely using recursive descent.
 * Respects standard precedence: parentheses -> unary +/- -> × / ÷ -> + / −.
 *
 * Contextual percentage behavior:
 * - Standalone `50%` => `0.5`
 * - `50 × 20%` => `50 × 0.2` => `10`
 * - `100 ÷ 50%` => `100 ÷ 0.5` => `200`
 * - `200 + 10%` => `200 + (200 × 0.1)` => `220`
 * - `200 − 15%` => `200 − (200 × 0.15)` => `170`
 *
 * @param {string} raw
 * @returns {{ ok: true, value: number, formatted: string } | { ok: false, code: string, message: string }}
 */
export function evaluateExpression(raw) {
  const tokenResult = tokenize(raw);
  if (!tokenResult.ok) return tokenResult;

  const tokens = tokenResult.tokens;
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  /**
   * @returns {{ value: number, isPercent: boolean, rawPercentBase?: number }}
   */
  function parseAddSub() {
    let left = parseMulDiv();

    while (peek() && peek().type === 'OP' && (peek().value === '+' || peek().value === '-')) {
      const op = String(consume().value);
      let right = parseMulDiv();

      // Standard calculator UX: A + B% => A + (A * B/100) when left is not itself a bare %
      let rightVal = right.value;
      if (right.isPercent && !left.isPercent && right.rawPercentBase !== undefined) {
        rightVal = (left.value * right.rawPercentBase) / 100;
      }

      const nextVal = op === '+' ? left.value + rightVal : left.value - rightVal;
      if (!Number.isFinite(nextVal)) {
        throw { code: 'OVERFLOW', message: 'Result is too large' };
      }

      left = { value: normalizeFloat(nextVal), isPercent: false };
    }

    return left;
  }

  /**
   * @returns {{ value: number, isPercent: boolean, rawPercentBase?: number }}
   */
  function parseMulDiv() {
    let left = parseUnary();

    while (peek() && peek().type === 'OP' && (peek().value === '*' || peek().value === '/')) {
      const op = String(consume().value);
      const right = parseUnary();

      if (op === '/' && right.value === 0) {
        throw { code: 'DIV_BY_ZERO', message: 'Cannot divide by zero' };
      }

      const nextVal = op === '*' ? left.value * right.value : left.value / right.value;
      if (!Number.isFinite(nextVal)) {
        throw { code: 'OVERFLOW', message: 'Result is too large' };
      }

      left = { value: normalizeFloat(nextVal), isPercent: false };
    }

    return left;
  }

  /**
   * @returns {{ value: number, isPercent: boolean, rawPercentBase?: number }}
   */
  function parseUnary() {
    const tok = peek();
    if (tok && tok.type === 'OP' && (tok.value === '+' || tok.value === '-')) {
      consume();
      const operand = parseUnary();
      const signed = tok.value === '-' ? -operand.value : operand.value;
      return {
        value: Object.is(signed, -0) ? 0 : signed,
        isPercent: operand.isPercent,
        rawPercentBase:
          operand.rawPercentBase !== undefined
            ? tok.value === '-'
              ? -operand.rawPercentBase
              : operand.rawPercentBase
            : undefined,
      };
    }

    return parsePrimary();
  }

  /**
   * @returns {{ value: number, isPercent: boolean, rawPercentBase?: number }}
   */
  function parsePrimary() {
    const tok = peek();
    if (!tok) {
      throw { code: 'INCOMPLETE', message: 'Incomplete expression' };
    }

    if (tok.type === 'NUMBER') {
      consume();
      const rawNum = Number(tok.value);
      if (tok.isPercent) {
        return {
          value: normalizeFloat(rawNum / 100),
          isPercent: true,
          rawPercentBase: rawNum,
        };
      }
      return { value: rawNum, isPercent: false };
    }

    if (tok.type === 'LPAREN') {
      consume();
      const inner = parseAddSub();
      if (!peek() || peek().type !== 'RPAREN') {
        throw { code: 'INVALID_EXPR', message: 'Missing closing parenthesis' };
      }
      consume();

      if (peek() && peek().type === 'POSTFIX_PERCENT') {
        consume();
        return {
          value: normalizeFloat(inner.value / 100),
          isPercent: true,
          rawPercentBase: inner.value,
        };
      }

      return { value: inner.value, isPercent: false };
    }

    throw { code: 'INVALID_EXPR', message: 'Invalid expression' };
  }

  try {
    const result = parseAddSub();
    if (pos < tokens.length) {
      return { ok: false, code: 'INVALID_EXPR', message: 'Invalid expression' };
    }

    const cleanValue = normalizeFloat(result.value);
    if (!Number.isFinite(cleanValue)) {
      return { ok: false, code: 'OVERFLOW', message: 'Result is too large' };
    }

    return {
      ok: true,
      value: cleanValue,
      formatted: formatResultNumber(cleanValue),
    };
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && 'message' in err) {
      return { ok: false, code: String(err.code), message: String(err.message) };
    }
    return { ok: false, code: 'INVALID_EXPR', message: 'Invalid expression' };
  }
}

/**
 * Format a numeric result with thousands separators and clean precision.
 * Uses scientific notation for very large or very tiny values.
 * @param {number} value
 * @returns {string}
 */
export function formatResultNumber(value) {
  if (!Number.isFinite(value)) return 'Error';
  const clean = normalizeFloat(value);
  if (clean === 0) return '0';

  const abs = Math.abs(clean);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-7)) {
    return clean.toExponential(6).replace(/\.?0+(e)/, '$1');
  }

  const raw = String(clean);
  if (raw.includes('e') || raw.includes('E')) {
    return raw;
  }

  const isNeg = raw.startsWith('-');
  const unsigned = isNeg ? raw.slice(1) : raw;
  const [intPart, decPart] = unsigned.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return `${isNeg ? '-' : ''}${formattedInt}${decPart !== undefined ? `.${decPart}` : ''}`;
}

/**
 * Convert a numeric value into a raw editable expression string (no commas).
 * @param {number} value
 * @returns {string}
 */
export function numberToRawString(value) {
  const clean = normalizeFloat(value);
  if (clean === 0) return '0';
  return String(clean);
}

/**
 * Add thousands separators to number tokens in a live expression string
 * without losing trailing decimal points or trailing fractional zeros.
 * @param {string} expr
 * @returns {string}
 */
export function formatExpressionForDisplay(expr) {
  if (!expr) return '0';

  // Format each standalone numeric token while preserving trailing dots/zeros
  const formatted = expr.replace(/(\d+)(\.\d*)?/g, (_, intPart, decPart = '') => {
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${grouped}${decPart}`;
  });

  return formatted
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/ - /g, ' − ')
    .replace(/\(-/g, '(−')
    .replace(/^-/, '−');
}

/**
 * Compute a real-time preview result string for the current expression.
 * Returns null if there is no operator/percent yet or expression is incomplete.
 * @param {string} expr
 * @returns {{ ok: true, formatted: string } | { ok: false, isDivByZero: boolean, message: string } | null}
 */
export function getLivePreview(expr) {
  const trimmed = String(expr ?? '').trim();
  if (!trimmed) return null;

  // Only show preview when there's a binary operator, %, or closing paren to evaluate
  const hasBinaryOp = /(?:\d|%|\))\s+[+\-*/]\s+\S/.test(trimmed);
  const hasPercent = trimmed.includes('%');
  const endsWithOp = /[+\-*/]\s*$/.test(trimmed);

  if (!hasBinaryOp && !hasPercent) return null;
  if (endsWithOp) return null;

  const evalRes = evaluateExpression(trimmed);
  if (evalRes.ok) {
    return { ok: true, formatted: evalRes.formatted };
  }

  if (evalRes.code === 'DIV_BY_ZERO') {
    return { ok: false, isDivByZero: true, message: evalRes.message };
  }

  return null;
}

/**
 * Check whether the current active number segment already contains a decimal point.
 * @param {string} expr
 * @returns {string}
 */
function getLastSegment(expr) {
  const match = expr.match(/(\(-?\d*\.?\d*%?|-?\d*\.?\d*%?)$/);
  return match ? match[0] : '';
}

/**
 * Append a digit (0-9) safely to the expression string.
 * @param {string} expr
 * @param {string} digit
 * @param {boolean} justEvaluated
 * @returns {string}
 */
export function appendDigit(expr, digit, justEvaluated = false) {
  if (!/^[0-9]$/.test(digit)) return expr;
  if (justEvaluated || !expr) return digit;

  // Prevent starting a new number right after '%' or ')' without an operator
  if (expr.endsWith('%') || expr.endsWith(')')) {
    return `${expr} * ${digit}`;
  }

  // Replace leading standalone '0' with new digit (e.g. '0' -> '7', '10 + 0' -> '10 + 7')
  if (expr === '0') return digit;
  if (/\s0$/.test(expr)) {
    return `${expr.slice(0, -1)}${digit}`;
  }
  if (expr === '-0') return `-${digit}`;

  return `${expr}${digit}`;
}

/**
 * Append a decimal point safely (prevents multiple decimals in one number).
 * @param {string} expr
 * @param {boolean} justEvaluated
 * @returns {string}
 */
export function appendDecimal(expr, justEvaluated = false) {
  if (justEvaluated || !expr) return '0.';
  if (/\s$/.test(expr)) return `${expr}0.`;
  if (expr.endsWith('%') || expr.endsWith(')')) return `${expr} * 0.`;

  const last = getLastSegment(expr);
  if (last.includes('.')) return expr;

  return `${expr}.`;
}

/**
 * Append or replace a binary operator (+, -, *, /).
 * Handles consecutive operator input by replacing the previous operator cleanly.
 * @param {string} expr
 * @param {string} opInput
 * @returns {string}
 */
export function appendOperator(expr, opInput) {
  const asciiOp = DISPLAY_TO_ASCII_OP[opInput];
  if (!asciiOp) return expr;

  const base = String(expr ?? '');
  if (!base) {
    return `0 ${asciiOp} `;
  }

  // Replace trailing binary operator if present (consecutive operator rule)
  const trailingOpPattern = /\s[+\-*/]\s$/;
  if (trailingOpPattern.test(base)) {
    return base.replace(trailingOpPattern, ` ${asciiOp} `);
  }

  // Strip stray trailing decimal point before operator (e.g. "5." + "+" -> "5 + ")
  const cleaned = base.endsWith('.') ? base.slice(0, -1) : base;
  return `${cleaned} ${asciiOp} `;
}

/**
 * Toggle percentage (%) on the active operand safely.
 * @param {string} expr
 * @returns {string}
 */
export function appendPercent(expr) {
  if (!expr || /\s$/.test(expr)) return expr;
  if (expr.endsWith('%')) return expr;
  const cleaned = expr.endsWith('.') ? expr.slice(0, -1) : expr;
  if (!/[0-9)]$/.test(cleaned)) return expr;
  return `${cleaned}%`;
}

/**
 * Toggle the sign (+/-) of the current active number operand.
 * @param {string} expr
 * @returns {string}
 */
export function toggleSign(expr) {
  const base = String(expr ?? '');
  if (!base || base === '0') return base || '0';
  if (/\s$/.test(base)) return base;

  // Match wrapped negative operand at the end: e.g. "10 + (-5)" -> "10 + 5"
  const wrappedMatch = base.match(/^(.*)\(-(\d*\.?\d*%?)\)$/);
  if (wrappedMatch) {
    return `${wrappedMatch[1]}${wrappedMatch[2]}`;
  }

  // Match leading negative number: e.g. "-5.2" -> "5.2"
  const leadingNegMatch = base.match(/^-(\d*\.?\d*%?)$/);
  if (leadingNegMatch) {
    return leadingNegMatch[1];
  }

  // Match leading positive number: e.g. "5.2" -> "-5.2"
  const leadingPosMatch = base.match(/^(\d*\.?\d*%?)$/);
  if (leadingPosMatch) {
    if (leadingPosMatch[1] === '0') return '0';
    return `-${leadingPosMatch[1]}`;
  }

  // Match trailing positive operand after an operator: e.g. "10 + 5" -> "10 + (-5)"
  const trailingOperandMatch = base.match(/^(.*\s)(\d*\.?\d*%?)$/);
  if (trailingOperandMatch) {
    if (trailingOperandMatch[2] === '0') return base;
    return `${trailingOperandMatch[1]}(-${trailingOperandMatch[2]})`;
  }

  return base;
}

/**
 * Delete the last entered character or operator token cleanly.
 * @param {string} expr
 * @returns {string}
 */
export function deleteLast(expr) {
  const base = String(expr ?? '');
  if (!base) return '0';

  // If ending with operator padded with spaces (" + "), remove the whole operator token
  if (/\s[+\-*/]\s$/.test(base)) {
    return base.slice(0, -3) || '0';
  }

  // If ending with wrapped negative operand like "(-5)", unwrap nicely or delete digit
  const wrappedSingle = base.match(/^(.*)\(-(\d)\)$/);
  if (wrappedSingle) {
    return wrappedSingle[1].trimEnd() ? wrappedSingle[1] : '0';
  }

  const next = base.slice(0, -1);
  if (!next || next === '-') return '0';
  return next;
}
