/**
 * Tokenizer for RRULE strings
 * Uses Scanner approach to prevent ReDoS attacks
 */

import type { Token } from './types';
import { SecurityError } from './types';

const ALLOWED_KEYS = new Set([
  'FREQ',
  'DTSTART',
  'UNTIL',
  'COUNT',
  'INTERVAL',
  'BYDAY',
  'BYMONTH',
  'BYMONTHDAY',
  'BYHOUR',
  'BYMINUTE',
  'BYSECOND',
  'BYSETPOS',
  'BYYEARDAY',
  'BYWEEKNO',
  'WKST',
  'TZID',
]);

export class Tokenizer {
  private input: string;
  private position: number = 0;

  constructor(input: string, maxLength: number = 2000) {
    if (input.length > maxLength) {
      throw new SecurityError(`Input length exceeds maximum allowed length of ${maxLength}`);
    }
    this.input = input.trim();
  }

  /**
   * Get next token from input
   * This sequential approach prevents ReDoS vulnerabilities
   */
  next(): Token {
    // Skip whitespace
    while (this.position < this.input.length && /\s/.test(this.input[this.position])) {
      this.position++;
    }

    // End of input
    if (this.position >= this.input.length) {
      return { type: 'EOF', value: '', position: this.position };
    }

    const startPos = this.position;
    const char = this.input[this.position];

    // Separator (semicolon or equals)
    if (char === ';' || char === '=') {
      this.position++;
      return { type: 'SEPARATOR', value: char, position: startPos };
    }

    // Key or Value
    const valueStart = this.position;
    while (
      this.position < this.input.length &&
      this.input[this.position] !== ';' &&
      this.input[this.position] !== '=' &&
      !/\s/.test(this.input[this.position])
    ) {
      this.position++;
    }

    const value = this.input.slice(valueStart, this.position);

    // Check if it's a valid key (allowlist)
    if (ALLOWED_KEYS.has(value.toUpperCase())) {
      return { type: 'KEY', value: value.toUpperCase(), position: startPos };
    }

    // Otherwise it's a value
    return { type: 'VALUE', value, position: startPos };
  }

  /**
   * Peek at next token without consuming it
   */
  peek(): Token {
    const savedPosition = this.position;
    const token = this.next();
    this.position = savedPosition;
    return token;
  }

  /**
   * Check if we've reached the end
   */
  isEnd(): boolean {
    return this.position >= this.input.length;
  }

  /**
   * Get all tokens (for debugging)
   */
  tokenize(): Token[] {
    const tokens: Token[] = [];
    let token: Token;
    do {
      token = this.next();
      tokens.push(token);
    } while (token.type !== 'EOF');
    return tokens;
  }
}
