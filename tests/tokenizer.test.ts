/**
 * Tests for Tokenizer
 */

import { describe, test, expect } from 'bun:test';
import { Tokenizer } from '../src/tokenizer';
import { SecurityError } from '../src/types';

describe('Tokenizer', () => {
  test('should tokenize simple RRULE string', () => {
    const tokenizer = new Tokenizer('FREQ=DAILY;COUNT=10');
    const tokens = tokenizer.tokenize();

    expect(tokens.length).toBeGreaterThan(0);
    expect(tokens[0].type).toBe('KEY');
    expect(tokens[0].value).toBe('FREQ');
  });

  test('should handle DTSTART with date format', () => {
    const tokenizer = new Tokenizer('FREQ=YEARLY;DTSTART=20240229T000000Z');
    const tokens = tokenizer.tokenize();

    const freqToken = tokens.find((t) => t.value === 'FREQ');
    const dtstartToken = tokens.find((t) => t.value === 'DTSTART');

    expect(freqToken).toBeDefined();
    expect(dtstartToken).toBeDefined();
  });

  test('should reject input exceeding max length', () => {
    const longString = 'FREQ=DAILY;'.repeat(300);
    expect(() => new Tokenizer(longString, 2000)).toThrow(SecurityError);
  });

  test('should handle whitespace', () => {
    const tokenizer = new Tokenizer('  FREQ = DAILY ; COUNT = 10  ');
    const tokens = tokenizer.tokenize();

    const freqToken = tokens.find((t) => t.value === 'FREQ');
    expect(freqToken).toBeDefined();
  });

  test('should allow RFC 5545 keywords', () => {
    const tokenizer = new Tokenizer('FREQ=DAILY;INTERVAL=2;BYDAY=MO,TU;BYMONTH=1,2');
    const tokens = tokenizer.tokenize();

    const keywords = tokens.filter((t) => t.type === 'KEY').map((t) => t.value);
    expect(keywords).toContain('FREQ');
    expect(keywords).toContain('INTERVAL');
    expect(keywords).toContain('BYDAY');
    expect(keywords).toContain('BYMONTH');
  });
});
