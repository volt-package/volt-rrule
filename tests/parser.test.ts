/**
 * Tests for Parser
 */

import { describe, test, expect } from 'bun:test';
import { parseRRule } from '../src/parser';
import { ParseError } from '../src/types';

describe('RRuleParser', () => {
  test('should parse simple FREQ', () => {
    const options = parseRRule('FREQ=DAILY');
    expect(options.freq).toBe('DAILY');
  });

  test('should parse FREQ with COUNT', () => {
    const options = parseRRule('FREQ=WEEKLY;COUNT=10');
    expect(options.freq).toBe('WEEKLY');
    expect(options.count).toBe(10);
  });

  test('should parse FREQ with INTERVAL', () => {
    const options = parseRRule('FREQ=MONTHLY;INTERVAL=2');
    expect(options.freq).toBe('MONTHLY');
    expect(options.interval).toBe(2);
  });

  test('should parse DTSTART in iCalendar format', () => {
    const options = parseRRule('FREQ=YEARLY;DTSTART=20240229T000000Z');
    expect(options.dtstart).toBeInstanceOf(Date);
    expect(options.dtstart?.getUTCFullYear()).toBe(2024);
    expect(options.dtstart?.getUTCMonth()).toBe(1); // February (0-indexed)
    expect(options.dtstart?.getUTCDate()).toBe(29);
  });

  test('should parse UNTIL', () => {
    const options = parseRRule('FREQ=DAILY;UNTIL=20251231T235959Z');
    expect(options.until).toBeInstanceOf(Date);
  });

  test('should parse BYDAY', () => {
    const options = parseRRule('FREQ=WEEKLY;BYDAY=MO,WE,FR');
    expect(options.byDay).toEqual(['MO', 'WE', 'FR']);
  });

  test('should parse BYMONTH', () => {
    const options = parseRRule('FREQ=YEARLY;BYMONTH=1,6,12');
    expect(options.byMonth).toEqual([1, 6, 12]);
  });

  test('should throw error for missing FREQ', () => {
    expect(() => parseRRule('COUNT=10')).toThrow(ParseError);
  });

  test('should throw error for invalid FREQ', () => {
    expect(() => parseRRule('FREQ=INVALID')).toThrow(ParseError);
  });

  test('should throw error for invalid date format', () => {
    expect(() => parseRRule('FREQ=DAILY;DTSTART=invalid-date')).toThrow(ParseError);
  });

  test('should handle complex RRULE', () => {
    const rrule = 'FREQ=MONTHLY;INTERVAL=2;COUNT=12;BYDAY=MO,WE,FR;BYMONTH=1,3,5';
    const options = parseRRule(rrule);

    expect(options.freq).toBe('MONTHLY');
    expect(options.interval).toBe(2);
    expect(options.count).toBe(12);
    expect(options.byDay).toEqual(['MO', 'WE', 'FR']);
    expect(options.byMonth).toEqual([1, 3, 5]);
  });
});
