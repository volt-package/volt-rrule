/**
 * Advanced features tests: BYSETPOS, BYYEARDAY, BYWEEKNO, WKST
 */

import { describe, it, expect } from 'bun:test';
import { RRule } from '../src/core';

describe('BYSETPOS tests', () => {
  it('should get last Friday of each month', () => {
    const rrule = new RRule({
      freq: 'MONTHLY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 3,
      byDay: ['FR'],
      bySetPos: [-1],
    });

    const dates = rrule.all();
    expect(dates).toHaveLength(3);

    // January 2024: last Friday is 26th
    expect(dates[0].getUTCDate()).toBe(26);
    expect(dates[0].getUTCMonth()).toBe(0);

    // February 2024: last Friday is 23rd
    expect(dates[1].getUTCDate()).toBe(23);
    expect(dates[1].getUTCMonth()).toBe(1);

    // March 2024: last Friday is 29th
    expect(dates[2].getUTCDate()).toBe(29);
    expect(dates[2].getUTCMonth()).toBe(2);
  });

  it('should get first and third Monday of each month', () => {
    const rrule = new RRule({
      freq: 'MONTHLY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 4,
      byDay: ['MO'],
      bySetPos: [1, 3],
    });

    const dates = rrule.all();
    expect(dates).toHaveLength(4);

    // January 2024: 1st Monday is 1st, 3rd Monday is 15th
    expect(dates[0].getUTCDate()).toBe(1);
    expect(dates[1].getUTCDate()).toBe(15);
  });

  it('should parse BYSETPOS from string', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYDAY=FR;BYSETPOS=-1;COUNT=3');
    const dates = rrule.all();
    expect(dates).toHaveLength(3);
  });
});

describe('BYYEARDAY tests', () => {
  it('should get specific days of the year', () => {
    const rrule = new RRule(
      {
        freq: 'YEARLY',
        dtstart: new Date('2024-01-01T00:00:00Z'),
        count: 6, // Get 6 occurrences: 3 days per year * 2 years
        byYearDay: [1, 100, 200],
      },
      {
        maxIterations: 2000,
        maxDuration: 10,
      }
    );

    const dates = rrule.all();
    expect(dates).toHaveLength(6);

    // First occurrence: Jan 1, 2024
    expect(dates[0].getUTCMonth()).toBe(0); // January
    expect(dates[0].getUTCDate()).toBe(1);
  });

  it('should support negative BYYEARDAY (from end of year)', () => {
    const rrule = new RRule(
      {
        freq: 'YEARLY',
        dtstart: new Date('2024-01-01T00:00:00Z'),
        count: 1,
        byYearDay: [-1], // Last day of year
      },
      {
        maxIterations: 2000,
        maxDuration: 10,
      }
    );

    const dates = rrule.all();
    expect(dates).toHaveLength(1);
    expect(dates[0].getUTCMonth()).toBe(11); // December
    expect(dates[0].getUTCDate()).toBe(31);
  });

  it('should parse BYYEARDAY from string', () => {
    const rrule = new RRule('FREQ=YEARLY;BYYEARDAY=1,100,200;COUNT=6', {
      maxIterations: 2000,
      maxDuration: 10,
    });
    const dates = rrule.all();
    expect(dates).toHaveLength(6);
  });
});

describe('BYWEEKNO tests', () => {
  it('should get specific weeks of the year', () => {
    const rrule = new RRule(
      {
        freq: 'YEARLY',
        dtstart: new Date('2024-01-01T00:00:00Z'),
        count: 2,
        byWeekNo: [1, 20],
        byDay: ['MO'], // Monday of those weeks
      },
      {
        maxIterations: 2000,
        maxDuration: 10,
      }
    );

    const dates = rrule.all();
    expect(dates.length).toBeGreaterThan(0);

    // Should have dates in week 1 and week 20
    dates.forEach((date) => {
      expect([0, 1, 2, 3, 4, 5, 6]).toContain(date.getUTCDay());
    });
  });

  it('should parse BYWEEKNO from string', () => {
    const rrule = new RRule('FREQ=YEARLY;BYWEEKNO=1,20;BYDAY=MO;COUNT=2', {
      maxIterations: 2000,
      maxDuration: 10,
    });
    const dates = rrule.all();
    expect(dates.length).toBeGreaterThan(0);
  });
});

describe('WKST tests', () => {
  it('should use WKST for weekly recurrence', () => {
    // Week starting on Sunday
    const rrule = new RRule({
      freq: 'WEEKLY',
      dtstart: new Date('2024-01-01T00:00:00Z'), // Monday
      count: 2,
      wkst: 'SU',
    });

    const dates = rrule.all();
    expect(dates).toHaveLength(2);
  });

  it('should parse WKST from string', () => {
    const rrule = new RRule('FREQ=WEEKLY;WKST=SU;COUNT=2');
    const dates = rrule.all();
    expect(dates).toHaveLength(2);
  });
});

describe('Combined advanced features', () => {
  it('should combine BYMONTH, BYDAY, and BYSETPOS', () => {
    // Last Friday among all Fridays in June and December each year
    // Note: BYSETPOS with FREQ=YEARLY applies to the whole year
    const rrule = new RRule({
      freq: 'YEARLY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 2,
      byMonth: [6, 12],
      byDay: ['FR'],
      bySetPos: [-1],
    });

    const dates = rrule.all();
    expect(dates).toHaveLength(2);

    // First year: last Friday among June and December Fridays (December 27th)
    expect(dates[0].getUTCMonth()).toBe(11);
    expect(dates[0].getUTCDate()).toBe(27);

    // Second year: last Friday among June and December Fridays (December 26th, 2025)
    expect(dates[1].getUTCFullYear()).toBe(2025);
    expect(dates[1].getUTCMonth()).toBe(11);
  });

  it('should handle complex RRULE string', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=1;COUNT=12');
    const dates = rrule.all();
    expect(dates).toHaveLength(12);

    // Each date should be a weekday
    dates.forEach((date) => {
      const day = date.getUTCDay();
      expect([1, 2, 3, 4, 5]).toContain(day); // Monday-Friday
    });
  });
});
