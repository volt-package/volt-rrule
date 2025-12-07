/**
 * Tests for RRule core functionality
 */

import { describe, test, expect } from 'bun:test';
import { RRule } from '../src/core';

describe('RRule', () => {
  test('should generate daily recurrence', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 5,
    });

    const dates = rrule.all();
    expect(dates.length).toBe(5);

    expect(dates[0].getUTCDate()).toBe(1);
    expect(dates[1].getUTCDate()).toBe(2);
    expect(dates[2].getUTCDate()).toBe(3);
    expect(dates[3].getUTCDate()).toBe(4);
    expect(dates[4].getUTCDate()).toBe(5);
  });

  test('should generate weekly recurrence', () => {
    const rrule = new RRule({
      freq: 'WEEKLY',
      dtstart: new Date(Date.UTC(2024, 0, 1)), // Monday
      count: 4,
    });

    const dates = rrule.all();
    expect(dates.length).toBe(4);

    // Each date should be 7 days apart
    expect(dates[1].getTime() - dates[0].getTime()).toBe(7 * 24 * 60 * 60 * 1000);
    expect(dates[2].getTime() - dates[1].getTime()).toBe(7 * 24 * 60 * 60 * 1000);
  });

  test('should generate monthly recurrence', () => {
    const rrule = new RRule({
      freq: 'MONTHLY',
      dtstart: new Date(Date.UTC(2024, 0, 15)), // Jan 15
      count: 3,
    });

    const dates = rrule.all();
    expect(dates.length).toBe(3);

    expect(dates[0].getUTCMonth()).toBe(0); // January
    expect(dates[1].getUTCMonth()).toBe(1); // February
    expect(dates[2].getUTCMonth()).toBe(2); // March
  });

  test('should generate yearly recurrence', () => {
    const rrule = new RRule({
      freq: 'YEARLY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 3,
    });

    const dates = rrule.all();
    expect(dates.length).toBe(3);

    expect(dates[0].getUTCFullYear()).toBe(2024);
    expect(dates[1].getUTCFullYear()).toBe(2025);
    expect(dates[2].getUTCFullYear()).toBe(2026);
  });

  test('should respect INTERVAL', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      interval: 3,
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 4,
    });

    const dates = rrule.all();
    expect(dates.length).toBe(4);

    expect(dates[0].getUTCDate()).toBe(1);
    expect(dates[1].getUTCDate()).toBe(4);
    expect(dates[2].getUTCDate()).toBe(7);
    expect(dates[3].getUTCDate()).toBe(10);
  });

  test('should respect UNTIL', () => {
    const start = new Date(Date.UTC(2024, 0, 1));
    const until = new Date(Date.UTC(2024, 0, 10));

    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: start,
      until: until,
    });

    const dates = rrule.all();
    expect(dates.length).toBe(10);
    expect(dates[dates.length - 1].getTime()).toBeLessThanOrEqual(until.getTime());
  });

  test('should work with BYDAY filter', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date(Date.UTC(2024, 0, 1)), // Monday
      count: 10,
      byDay: ['MO', 'WE', 'FR'],
    });

    const dates = rrule.all();
    expect(dates.length).toBe(10);

    // All dates should be Monday, Wednesday, or Friday
    for (const date of dates) {
      const day = date.getUTCDay();
      expect([1, 3, 5]).toContain(day); // 1=Mon, 3=Wed, 5=Fri
    }
  });

  test('should work with BYMONTH filter', () => {
    const rrule = new RRule({
      freq: 'MONTHLY',
      dtstart: new Date(Date.UTC(2024, 0, 15)),
      count: 6,
      byMonth: [1, 6, 12], // January, June, December
    });

    const dates = rrule.all();

    // All dates should be in January, June, or December
    for (const date of dates) {
      const month = date.getUTCMonth() + 1; // 1-indexed
      expect([1, 6, 12]).toContain(month);
    }
  });

  test('should parse RRULE string', () => {
    const rrule = new RRule('FREQ=DAILY;COUNT=5;DTSTART=20240101T000000Z');
    const dates = rrule.all();

    expect(dates.length).toBe(5);
  });

  test('should convert back to string', () => {
    const rrule = new RRule({
      freq: 'WEEKLY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 10,
      interval: 2,
    });

    const str = rrule.toString();
    expect(str).toContain('FREQ=WEEKLY');
    expect(str).toContain('COUNT=10');
    expect(str).toContain('INTERVAL=2');
  });

  test('should use iterator for lazy evaluation', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 1000,
    });

    let count = 0;
    for (const date of rrule.iterator()) {
      count++;
      if (count >= 10) break; // Stop early
    }

    expect(count).toBe(10);
  });

  test('should take first N dates', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 100,
    });

    const dates = rrule.take(5);
    expect(dates.length).toBe(5);
  });

  test('should get first date', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 10,
    });

    const first = rrule.first();
    expect(first).not.toBeNull();
    expect(first?.getUTCDate()).toBe(1);
  });

  test('should get dates between', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date(Date.UTC(2024, 0, 1)),
      count: 31,
    });

    const after = new Date(Date.UTC(2024, 0, 10));
    const before = new Date(Date.UTC(2024, 0, 20));

    const dates = rrule.between(after, before);

    expect(dates.length).toBeGreaterThan(0);
    for (const date of dates) {
      expect(date.getTime()).toBeGreaterThan(after.getTime());
      expect(date.getTime()).toBeLessThan(before.getTime());
    }
  });
});
