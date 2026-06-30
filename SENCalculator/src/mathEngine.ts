type TokenType = 'NUMBER' | 'OPERATOR' | 'UNARY_OP' | 'FUNCTION' | 'LPAREN' | 'RPAREN' | 'CONSTANT' | 'POSTFIX_OP';

interface Token {
  type: TokenType;
  value: string;
}

export function cleanFloat(num: number): number {
  if (isNaN(num) || !isFinite(num)) return num;
  // Round to 10 significant figures to eliminate floating-point noise
  return parseFloat(num.toPrecision(10));
}

export function factorial(n: number): number {
  if (n === 0 || n === 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function computeNPr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || n < r) {
    throw new Error('Invalid inputs');
  }
  return factorial(n) / factorial(n - r);
}

export function computeNCr(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || n < r) {
    throw new Error('Invalid inputs');
  }
  return factorial(n) / (factorial(r) * factorial(n - r));
}

export interface StatResult {
  mean: number;
  variance: number;
  stdDev: number;
}

export function computeStats(numbers: number[]): StatResult {
  if (numbers.length === 0) {
    throw new Error('Empty statistics');
  }
  const n = numbers.length;
  const mean = numbers.reduce((sum, val) => sum + val, 0) / n;
  const variance = numbers.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);
  return { mean, variance, stdDev };
}

export function parseStatInput(input: string): number[] {
  const parts = input.split(',');
  const numbers: number[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed === '') continue;
    const val = Number(trimmed);
    if (isNaN(val)) throw new Error('Invalid number');
    numbers.push(val);
  }
  return numbers;
}

export function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  
  // Standardize operators & symbols
  const cleanExpr = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .trim();

  const isOperator = (char: string) => ['+', '-', '*', '/', '^'].includes(char);

  while (i < cleanExpr.length) {
    const char = cleanExpr[i];

    if (char === ' ' || char === '\t') {
      i++;
      continue;
    }

    // Numbers (including decimals and scientific notation)
    if (/\d/.test(char) || (char === '.' && /\d/.test(cleanExpr[i + 1] || ''))) {
      let numStr = '';
      while (
        i < cleanExpr.length &&
        (/[\d\.]/.test(cleanExpr[i]) ||
          (cleanExpr[i].toLowerCase() === 'e' && /[\d\+\-]/.test(cleanExpr[i + 1] || '')))
      ) {
        if (cleanExpr[i].toLowerCase() === 'e') {
          numStr += cleanExpr[i];
          i++;
          if (cleanExpr[i] === '+' || cleanExpr[i] === '-') {
            numStr += cleanExpr[i];
            i++;
          }
        } else {
          numStr += cleanExpr[i];
          i++;
        }
      }
      tokens.push({ type: 'NUMBER', value: numStr });
      continue;
    }

    // Constants
    if (cleanExpr.substring(i, i + 2) === 'pi') {
      tokens.push({ type: 'CONSTANT', value: 'pi' });
      i += 2;
      continue;
    }
    if (char === 'e' && !/[a-zA-Z]/.test(cleanExpr[i + 1] || '')) {
      tokens.push({ type: 'CONSTANT', value: 'e' });
      i++;
      continue;
    }

    // Parentheses
    if (char === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }

    // Postfix Operator (Factorial)
    if (char === '!') {
      tokens.push({ type: 'POSTFIX_OP', value: '!' });
      i++;
      continue;
    }

    // Scientific functions
    const functions = ['asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'sqrt', 'ln', 'log'];
    let foundFunc = false;
    for (const func of functions) {
      if (cleanExpr.substring(i, i + func.length) === func) {
        tokens.push({ type: 'FUNCTION', value: func });
        i += func.length;
        foundFunc = true;
        break;
      }
    }
    if (foundFunc) continue;

    // Operators and Unary operators
    if (isOperator(char)) {
      if (char === '-') {
        const prev = tokens[tokens.length - 1];
        const isUnary = !prev || prev.type === 'OPERATOR' || prev.type === 'LPAREN' || prev.type === 'UNARY_OP';
        if (isUnary) {
          tokens.push({ type: 'UNARY_OP', value: 'u-' });
        } else {
          tokens.push({ type: 'OPERATOR', value: '-' });
        }
      } else {
        tokens.push({ type: 'OPERATOR', value: char });
      }
      i++;
      continue;
    }

    throw new Error('Invalid character: ' + char);
  }

  return tokens;
}

export function shuntingYard(tokens: Token[]): Token[] {
  const outputQueue: Token[] = [];
  const operatorStack: Token[] = [];

  const precedence: Record<string, number> = {
    '+': 2,
    '-': 2,
    '*': 3,
    '/': 3,
    'u-': 4,
    '^': 4,
    '!': 5,
  };

  const isRightAssociative = (val: string) => val === '^' || val === 'u-';

  for (const token of tokens) {
    if (token.type === 'NUMBER' || token.type === 'CONSTANT') {
      outputQueue.push(token);
    } else if (token.type === 'FUNCTION') {
      operatorStack.push(token);
    } else if (token.type === 'POSTFIX_OP') {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1].type !== 'LPAREN' &&
        (precedence[operatorStack[operatorStack.length - 1].value] || 0) >= precedence[token.value]
      ) {
        outputQueue.push(operatorStack.pop()!);
      }
      outputQueue.push(token);
    } else if (token.type === 'OPERATOR' || token.type === 'UNARY_OP') {
      const o1 = token.value;
      while (operatorStack.length > 0) {
        const top = operatorStack[operatorStack.length - 1];
        if (top.type === 'LPAREN') break;

        const o2 = top.value;
        const p1 = precedence[o1] || 0;
        const p2 = precedence[o2] || 0;

        if (p2 > p1 || (p2 === p1 && !isRightAssociative(o1))) {
          outputQueue.push(operatorStack.pop()!);
        } else {
          break;
        }
      }
      operatorStack.push(token);
    } else if (token.type === 'LPAREN') {
      operatorStack.push(token);
    } else if (token.type === 'RPAREN') {
      let foundLparen = false;
      while (operatorStack.length > 0) {
        const top = operatorStack[operatorStack.length - 1];
        if (top.type === 'LPAREN') {
          operatorStack.pop();
          foundLparen = true;
          break;
        } else {
          outputQueue.push(operatorStack.pop()!);
        }
      }
      if (!foundLparen) {
        throw new Error('Mismatched parentheses');
      }
      if (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].type === 'FUNCTION') {
        outputQueue.push(operatorStack.pop()!);
      }
    }
  }

  while (operatorStack.length > 0) {
    const top = operatorStack[operatorStack.length - 1];
    if (top.type === 'LPAREN' || top.type === 'RPAREN') {
      throw new Error('Mismatched parentheses');
    }
    outputQueue.push(operatorStack.pop()!);
  }

  return outputQueue;
}

export function evaluateRPN(rpn: Token[]): number {
  const stack: number[] = [];

  for (const token of rpn) {
    if (token.type === 'NUMBER') {
      const val = parseFloat(token.value);
      if (isNaN(val)) throw new Error('Invalid number');
      stack.push(val);
    } else if (token.type === 'CONSTANT') {
      if (token.value === 'pi') {
        stack.push(Math.PI);
      } else if (token.value === 'e') {
        stack.push(Math.E);
      }
    } else if (token.type === 'UNARY_OP') {
      if (token.value === 'u-') {
        if (stack.length < 1) throw new Error('Malformed expression');
        const val = stack.pop()!;
        stack.push(-val);
      }
    } else if (token.type === 'POSTFIX_OP') {
      if (token.value === '!') {
        if (stack.length < 1) throw new Error('Malformed expression');
        const val = stack.pop()!;
        if (val < 0 || !Number.isInteger(val)) {
          throw new Error('Factorial must be positive integer');
        }
        stack.push(factorial(val));
      }
    } else if (token.type === 'OPERATOR') {
      if (stack.length < 2) throw new Error('Malformed expression');
      const b = stack.pop()!;
      const a = stack.pop()!;
      switch (token.value) {
        case '+':
          stack.push(a + b);
          break;
        case '-':
          stack.push(a - b);
          break;
        case '*':
          stack.push(a * b);
          break;
        case '/':
          if (b === 0) throw new Error('Division by zero');
          stack.push(a / b);
          break;
        case '^':
          stack.push(Math.pow(a, b));
          break;
        default:
          throw new Error('Unknown operator');
      }
    } else if (token.type === 'FUNCTION') {
      if (stack.length < 1) throw new Error('Malformed expression');
      const val = stack.pop()!;
      switch (token.value) {
        case 'sin':
          stack.push(Math.sin(degToRad(val)));
          break;
        case 'cos':
          stack.push(Math.cos(degToRad(val)));
          break;
        case 'tan': {
          const cosVal = Math.cos(degToRad(val));
          if (Math.abs(cosVal) < 1e-15) {
            throw new Error('Division by zero');
          }
          stack.push(Math.tan(degToRad(val)));
          break;
        }
        case 'asin':
          if (val < -1 || val > 1) throw new Error('asin out of range');
          stack.push(radToDeg(Math.asin(val)));
          break;
        case 'acos':
          if (val < -1 || val > 1) throw new Error('acos out of range');
          stack.push(radToDeg(Math.acos(val)));
          break;
        case 'atan':
          stack.push(radToDeg(Math.atan(val)));
          break;
        case 'sinh':
          stack.push(Math.sinh(val));
          break;
        case 'cosh':
          stack.push(Math.cosh(val));
          break;
        case 'tanh':
          stack.push(Math.tanh(val));
          break;
        case 'sqrt':
          if (val < 0) throw new Error('sqrt of negative');
          stack.push(Math.sqrt(val));
          break;
        case 'ln':
          if (val <= 0) throw new Error('log of non-positive');
          stack.push(Math.log(val));
          break;
        case 'log':
          if (val <= 0) throw new Error('log of non-positive');
          stack.push(Math.log10(val));
          break;
        default:
          throw new Error('Unknown function');
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error('Malformed expression');
  }

  return stack[0];
}

export function evaluateExpression(expr: string): string {
  try {
    if (expr.trim() === '') return '0';
    const tokens = tokenize(expr);
    const rpn = shuntingYard(tokens);
    const res = evaluateRPN(rpn);
    const cleaned = cleanFloat(res);
    if (isNaN(cleaned) || !isFinite(cleaned)) {
      return 'Error';
    }
    return String(cleaned);
  } catch (err) {
    return 'Error';
  }
}

export function livePreview(expr: string): string {
  if (expr.trim() === '') return '';
  let tempExpr = expr.trim();

  // Strip trailing operators/open brackets for a cleaner live evaluation
  while (
    tempExpr.length > 0 &&
    (tempExpr.endsWith('+') ||
      tempExpr.endsWith('-') ||
      tempExpr.endsWith('*') ||
      tempExpr.endsWith('/') ||
      tempExpr.endsWith('^') ||
      tempExpr.endsWith('(') ||
      tempExpr.endsWith('×') ||
      tempExpr.endsWith('÷'))
  ) {
    tempExpr = tempExpr.slice(0, -1).trim();
  }

  if (tempExpr === '') return '';

  try {
    const tokens = tokenize(tempExpr);
    const rpn = shuntingYard(tokens);
    const res = evaluateRPN(rpn);
    const cleaned = cleanFloat(res);
    if (isNaN(cleaned) || !isFinite(cleaned)) {
      return '';
    }
    return String(cleaned);
  } catch {
    return '';
  }
}
