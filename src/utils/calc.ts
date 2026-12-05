import type {
  CurrencyCode,
  DecimalPrecision,
  NoteLineItem,
  NumberGroupingStyle,
} from '../types';

export const CURRENCY_META: Record<
  CurrencyCode,
  { code: CurrencyCode; symbol: string; label: string; pkrRate: number }
> = {
  PKR: { code: 'PKR', symbol: 'Rs', label: 'PKR (Rs)', pkrRate: 1 },
  USD: { code: 'USD', symbol: 'USD', label: 'USD ($)', pkrRate: 278.0 },
  AED: { code: 'AED', symbol: 'AED', label: 'AED', pkrRate: 75.69 },
  SAR: { code: 'SAR', symbol: 'SAR', label: 'SAR', pkrRate: 74.12 },
  GBP: { code: 'GBP', symbol: 'GBP', label: 'GBP (£)', pkrRate: 352.4 },
  EUR: { code: 'EUR', symbol: 'EUR', label: 'EUR (€)', pkrRate: 294.5 },
};

/**
 * Safe recursive-descent arithmetic evaluator supporting +, -, *, /, % and decimals.
 */
export function evaluateExpression(expr: string): number {
  const sanitized = expr.replace(/[^0-9+\-*/.%]/g, '');
  if (!sanitized) return 0;
  const trimmed = sanitized.replace(/[+\-*/.]+$/, '');
  if (!trimmed) return 0;

  let pos = 0;

  function peek(): string {
    return trimmed[pos] ?? '';
  }

  function consume(): string {
    const ch = trimmed[pos] ?? '';
    pos += 1;
    return ch;
  }

  function parseNumber(): number {
    let numStr = '';
    let hasDot = false;
    while (pos < trimmed.length) {
      const ch = peek();
      if (ch >= '0' && ch <= '9') {
        numStr += consume();
      } else if (ch === '.' && !hasDot) {
        hasDot = true;
        numStr += consume();
      } else {
        break;
      }
    }
    let val = numStr ? parseFloat(numStr) : 0;
    if (!Number.isFinite(val)) val = 0;
    while (peek() === '%') {
      consume();
      val = val / 100;
    }
    return val;
  }

  function parseFactor(): number {
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '-') {
      consume();
      return -parseFactor();
    }
    return parseNumber();
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (pos < trimmed.length) {
      const op = peek();
      if (op === '*' || op === '/') {
        consume();
        const right = parseFactor();
        if (op === '*') {
          left = left * right;
        } else {
          left = right === 0 ? 0 : left / right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (pos < trimmed.length) {
      const op = peek();
      if (op === '+' || op === '-') {
        consume();
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  const result = parseExpr();
  return Number.isFinite(result) ? result : 0;
}

export function formatGroupedInteger(
  intStr: string,
  grouping: NumberGroupingStyle
): string {
  const clean = intStr.replace(/^0+(?=\d)/, '') || '0';
  if (grouping === 'space') {
    return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  if (grouping === 'south_asian') {
    if (clean.length <= 3) return clean;
    const lastThree = clean.slice(-3);
    const rest = clean.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return `${rest},${lastThree}`;
  }
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatNumberString(
  numStr: string,
  grouping: NumberGroupingStyle = 'international'
): string {
  if (!numStr) return '0';
  const negative = numStr.startsWith('-');
  const unsigned = negative ? numStr.slice(1) : numStr;
  const parts = unsigned.split('.');
  const formattedInt = formatGroupedInteger(parts[0] || '0', grouping);
  const joined = parts.length > 1 ? `${formattedInt}.${parts[1]}` : formattedInt;
  return negative ? `-${joined}` : joined;
}

export function formatNumber(
  value: number,
  grouping: NumberGroupingStyle = 'international',
  precision: DecimalPrecision = 2,
  forceDecimals = false
): string {
  if (!Number.isFinite(value)) return '0';
  const factor = Math.pow(10, precision);
  const rounded = Math.round(value * factor) / factor;
  const fixed = forceDecimals
    ? rounded.toFixed(precision)
    : Number(rounded.toFixed(precision)).toString();
  return formatNumberString(fixed, grouping);
}

export function formatCurrencyAmount(
  value: number,
  currency: CurrencyCode,
  grouping: NumberGroupingStyle,
  precision: DecimalPrecision
): string {
  const meta = CURRENCY_META[currency] || CURRENCY_META.PKR;
  const formatted = formatNumber(Math.abs(value), grouping, precision, false);
  const sign = value < 0 ? '-' : '';
  return `${sign}${meta.symbol} ${formatted}`;
}

export function formatDisplayExpression(
  expr: string,
  grouping: NumberGroupingStyle = 'international'
): string {
  if (!expr) return '0';
  return expr
    .replace(/(\d+(?:\.\d+)?)/g, (match) => formatNumberString(match, grouping))
    .replace(/\+/g, ' + ')
    .replace(/-/g, ' − ')
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ');
}

export function parseLineItemsFromExpression(
  expr: string,
  existingItems?: NoteLineItem[]
): NoteLineItem[] {
  const sanitized = expr.replace(/[^0-9+\-*/.%]/g, '').replace(/[+\-*/.]+$/, '');
  if (!sanitized) return [];

  const tokens = sanitized.match(/[+\-*/]?\d+(?:\.\d+)?%?/g) ?? [];
  return tokens.map((token, idx) => {
    let operator: NoteLineItem['operator'] = '+';
    let numPart = token;
    if (token.startsWith('+') || token.startsWith('-') || token.startsWith('*') || token.startsWith('/')) {
      operator = token[0] as NoteLineItem['operator'];
      numPart = token.slice(1);
    }
    const isPercent = numPart.endsWith('%');
    const numeric = parseFloat(isPercent ? numPart.slice(0, -1) : numPart) || 0;
    const prevLabel = existingItems?.[idx]?.label;
    return {
      id: existingItems?.[idx]?.id || `li-${idx + 1}`,
      label: prevLabel || `Entry ${idx + 1}`,
      operator,
      amount: isPercent ? numeric / 100 : numeric,
      rawToken: isPercent ? `${numeric}%` : undefined,
    };
  });
}

export function formatTimeStampNow(): string {
  const now = new Date();
  return `Today, ${now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}
