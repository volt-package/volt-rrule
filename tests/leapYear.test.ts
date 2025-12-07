/**
 * Tests for Leap Year logic
 * This is a critical test for the Korean business requirement
 */

import { describe, test, expect } from 'bun:test';
import { RRule } from '../src/core';
import { isLeapYear, isFeb29, adjustForLeapYear } from '../src/utils';

describe('Leap Year Logic', () => {
  test('should identify leap years correctly', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2025)).toBe(false);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2027)).toBe(false);
    expect(isLeapYear(2028)).toBe(true);
    expect(isLeapYear(2000)).toBe(true); // Divisible by 400
    expect(isLeapYear(1900)).toBe(false); // Divisible by 100 but not 400
  });

  test('should identify Feb 29 dates', () => {
    const feb29 = new Date(Date.UTC(2024, 1, 29));
    const feb28 = new Date(Date.UTC(2024, 1, 28));
    const mar1 = new Date(Date.UTC(2024, 2, 1));

    expect(isFeb29(feb29)).toBe(true);
    expect(isFeb29(feb28)).toBe(false);
    expect(isFeb29(mar1)).toBe(false);
  });

  test('should adjust Feb 29 to Feb 28 in non-leap years', () => {
    const originalDate = new Date(Date.UTC(2024, 1, 29, 10, 30, 0)); // Feb 29, 2024

    // Adjust to 2025 (non-leap year)
    const adjusted2025 = adjustForLeapYear(originalDate, 2025);
    expect(adjusted2025.getUTCFullYear()).toBe(2025);
    expect(adjusted2025.getUTCMonth()).toBe(1); // February
    expect(adjusted2025.getUTCDate()).toBe(28); // Should be 28, not 29
    expect(adjusted2025.getUTCHours()).toBe(10);
    expect(adjusted2025.getUTCMinutes()).toBe(30);

    // Adjust to 2028 (leap year)
    const adjusted2028 = adjustForLeapYear(originalDate, 2028);
    expect(adjusted2028.getUTCFullYear()).toBe(2028);
    expect(adjusted2028.getUTCMonth()).toBe(1);
    expect(adjusted2028.getUTCDate()).toBe(29); // Should remain 29
  });

  test('CRITICAL: should generate correct yearly recurrence from Feb 29', () => {
    const rrule = new RRule({
      freq: 'YEARLY',
      dtstart: new Date(Date.UTC(2024, 1, 29, 0, 0, 0)), // Feb 29, 2024
      count: 5,
    });

    const dates = rrule.all();

    expect(dates.length).toBe(5);

    // 2024-02-29 (leap year)
    expect(dates[0].getUTCFullYear()).toBe(2024);
    expect(dates[0].getUTCMonth()).toBe(1);
    expect(dates[0].getUTCDate()).toBe(29);

    // 2025-02-28 (non-leap year, should be adjusted to Feb 28)
    expect(dates[1].getUTCFullYear()).toBe(2025);
    expect(dates[1].getUTCMonth()).toBe(1);
    expect(dates[1].getUTCDate()).toBe(28);

    // 2026-02-28 (non-leap year)
    expect(dates[2].getUTCFullYear()).toBe(2026);
    expect(dates[2].getUTCMonth()).toBe(1);
    expect(dates[2].getUTCDate()).toBe(28);

    // 2027-02-28 (non-leap year)
    expect(dates[3].getUTCFullYear()).toBe(2027);
    expect(dates[3].getUTCMonth()).toBe(1);
    expect(dates[3].getUTCDate()).toBe(28);

    // 2028-02-29 (leap year, should be Feb 29 again)
    expect(dates[4].getUTCFullYear()).toBe(2028);
    expect(dates[4].getUTCMonth()).toBe(1);
    expect(dates[4].getUTCDate()).toBe(29);
  });

  test('should handle non-Feb 29 dates normally', () => {
    const rrule = new RRule({
      freq: 'YEARLY',
      dtstart: new Date(Date.UTC(2024, 0, 15)), // Jan 15, 2024
      count: 3,
    });

    const dates = rrule.all();

    expect(dates.length).toBe(3);
    expect(dates[0].getUTCMonth()).toBe(0);
    expect(dates[0].getUTCDate()).toBe(15);
    expect(dates[1].getUTCMonth()).toBe(0);
    expect(dates[1].getUTCDate()).toBe(15);
  });
});
