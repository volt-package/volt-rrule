/**
 * Security tests
 * Tests for ReDoS prevention and input validation
 */

import { describe, test, expect } from 'bun:test';
import { RRule } from '../src/core';
import { Tokenizer } from '../src/tokenizer';
import { SecurityError, SafetyLimitError } from '../src/types';

describe('Security Tests', () => {
  test('should reject excessively long input strings', () => {
    const longString = 'FREQ=DAILY;COUNT=1;'.repeat(200);
    expect(() => new Tokenizer(longString, 2000)).toThrow(SecurityError);
  });

  test('should enforce max iterations limit', () => {
    const rrule = new RRule(
      {
        freq: 'SECONDLY',
        dtstart: new Date(Date.UTC(2024, 0, 1)),
        count: 10000, // Request way more than safety limit
      },
      {
        maxIterations: 100, // But limit to 100
      }
    );

    expect(() => {
      rrule.all();
    }).toThrow(SafetyLimitError);
  });

  test('should enforce max duration limit', () => {
    const rrule = new RRule(
      {
        freq: 'YEARLY',
        dtstart: new Date(Date.UTC(2024, 0, 1)),
        count: 100, // 100 years
      },
      {
        maxDuration: 5, // But limit to 5 years
      }
    );

    expect(() => {
      rrule.all();
    }).toThrow(SafetyLimitError);
  });

  test('should handle high frequency recurrence safely', () => {
    const rrule = new RRule(
      {
        freq: 'SECONDLY',
        dtstart: new Date(Date.UTC(2024, 0, 1)),
        count: 50,
      },
      {
        maxIterations: 100,
        timeout: 100,
      }
    );

    // Should not throw as it's within limits
    const dates = rrule.all();
    expect(dates.length).toBe(50);
  });

  test('should use LRU cache for repeated parsing', () => {
    const rruleString = 'FREQ=DAILY;COUNT=10';

    // First parse
    const rrule1 = new RRule(rruleString);
    const size1 = RRule.getCacheSize();

    // Second parse (should use cache)
    const rrule2 = new RRule(rruleString);
    const size2 = RRule.getCacheSize();

    // Cache size should remain the same (reused)
    expect(size1).toBe(size2);
    expect(size2).toBeGreaterThan(0);

    // Both should produce same results
    expect(rrule1.all().length).toBe(rrule2.all().length);
  });

  test('should clear cache', () => {
    const rruleString = 'FREQ=DAILY;COUNT=10';
    new RRule(rruleString);

    const sizeBefore = RRule.getCacheSize();
    expect(sizeBefore).toBeGreaterThan(0);

    RRule.clearCache();

    const sizeAfter = RRule.getCacheSize();
    expect(sizeAfter).toBe(0);
  });

  test('should handle sequential tokenization without regex complexity', () => {
    // This test ensures the tokenizer doesn't use complex regex that could cause ReDoS
    const complexInput = 'FREQ=DAILY;' + 'INTERVAL=1;'.repeat(100);

    // Should complete quickly without hanging
    const start = Date.now();
    const tokenizer = new Tokenizer(complexInput, 5000);
    const tokens = tokenizer.tokenize();
    const elapsed = Date.now() - start;

    expect(tokens.length).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(100); // Should be very fast
  });
});
