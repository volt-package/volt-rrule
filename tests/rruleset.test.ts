/**
 * RRuleSet tests
 */

import { describe, it, expect } from 'bun:test';
import { RRule } from '../src/core';
import { RRuleSet } from '../src/rruleset';

describe('RRuleSet basic functionality', () => {
  it('should create empty RRuleSet', () => {
    const set = new RRuleSet();
    expect(set.rruleCount()).toBe(0);
    expect(set.rdateCount()).toBe(0);
    expect(set.exruleCount()).toBe(0);
    expect(set.exdateCount()).toBe(0);
  });

  it('should add RRules', () => {
    const set = new RRuleSet();
    set.rrule(new RRule('FREQ=DAILY;COUNT=3'));
    expect(set.rruleCount()).toBe(1);
  });

  it('should add RDATEs', () => {
    const set = new RRuleSet();
    set.rdate(new Date('2024-01-01T00:00:00Z'));
    set.rdate(new Date('2024-01-15T00:00:00Z'));
    expect(set.rdateCount()).toBe(2);
  });

  it('should add EXRules', () => {
    const set = new RRuleSet();
    set.exrule(new RRule('FREQ=WEEKLY;COUNT=2'));
    expect(set.exruleCount()).toBe(1);
  });

  it('should add EXDATEs', () => {
    const set = new RRuleSet();
    set.exdate(new Date('2024-01-01T00:00:00Z'));
    expect(set.exdateCount()).toBe(1);
  });
});

describe('RRuleSet combination logic', () => {
  it('should combine multiple RRules', () => {
    const set = new RRuleSet();

    // Every Monday
    set.rrule({
      freq: 'WEEKLY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 2,
      byDay: ['MO'],
    });

    // Every Tuesday
    set.rrule({
      freq: 'WEEKLY',
      dtstart: new Date('2024-01-02T00:00:00Z'),
      count: 2,
      byDay: ['TU'],
    });

    const dates = set.all();
    expect(dates).toHaveLength(4); // 2 Mondays + 2 Tuesdays
  });

  it('should combine RRules and RDATEs', () => {
    const set = new RRuleSet();

    set.rrule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 2,
    });

    set.rdate(new Date('2024-01-10T00:00:00Z'));
    set.rdate(new Date('2024-01-20T00:00:00Z'));

    const dates = set.all();
    expect(dates).toHaveLength(4); // 2 from RRULE + 2 RDATEs
  });

  it('should exclude dates with EXDATE', () => {
    const set = new RRuleSet();

    set.rrule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 5,
    });

    // Exclude Jan 2 and Jan 4
    set.exdate(new Date('2024-01-02T00:00:00Z'));
    set.exdate(new Date('2024-01-04T00:00:00Z'));

    const dates = set.all();
    expect(dates).toHaveLength(3); // 5 - 2 excluded

    // Check that excluded dates are not present
    const dateStrings = dates.map((d) => d.toISOString());
    expect(dateStrings).not.toContain('2024-01-02T00:00:00.000Z');
    expect(dateStrings).not.toContain('2024-01-04T00:00:00.000Z');
  });

  it('should exclude dates with EXRULE', () => {
    const set = new RRuleSet();

    // Include: Daily for 7 days
    set.rrule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 7,
    });

    // Exclude: Weekends (Saturday and Sunday)
    set.exrule({
      freq: 'WEEKLY',
      dtstart: new Date('2024-01-06T00:00:00Z'), // Saturday
      count: 2,
      byDay: ['SA', 'SU'],
    });

    const dates = set.all();
    expect(dates.length).toBeLessThan(7);

    // Check that weekends are excluded
    dates.forEach((date) => {
      const day = date.getUTCDay();
      expect([0, 6]).not.toContain(day); // Not Sunday or Saturday
    });
  });
});

describe('RRuleSet query methods', () => {
  it('should get first date', () => {
    const set = new RRuleSet();
    set.rdate(new Date('2024-01-15T00:00:00Z'));
    set.rdate(new Date('2024-01-01T00:00:00Z'));
    set.rdate(new Date('2024-01-10T00:00:00Z'));

    const first = set.first();
    expect(first).not.toBeNull();
    expect(first!.toISOString()).toBe('2024-01-01T00:00:00.000Z');
  });

  it('should get dates between range', () => {
    const set = new RRuleSet();
    set.rrule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 10,
    });

    const dates = set.between(new Date('2024-01-03T00:00:00Z'), new Date('2024-01-07T00:00:00Z'), true);

    expect(dates).toHaveLength(5); // Jan 3, 4, 5, 6, 7
  });

  it('should handle all() with limit', () => {
    const set = new RRuleSet();
    set.rrule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      count: 100,
    });

    const dates = set.all(10);
    expect(dates).toHaveLength(10);
  });
});

describe('RRuleSet serialization', () => {
  it('should convert to string', () => {
    const set = new RRuleSet();
    set.rrule('FREQ=DAILY;COUNT=3');
    set.rdate(new Date('2024-01-10T00:00:00Z'));
    set.exdate(new Date('2024-01-02T00:00:00Z'));

    const str = set.toString();
    expect(str).toContain('RRULE:');
    expect(str).toContain('RDATE:');
    expect(str).toContain('EXDATE:');
  });

  it('should clear all rules and dates', () => {
    const set = new RRuleSet();
    set.rrule('FREQ=DAILY;COUNT=3');
    set.rdate(new Date('2024-01-10T00:00:00Z'));
    set.exdate(new Date('2024-01-02T00:00:00Z'));

    set.clear();

    expect(set.rruleCount()).toBe(0);
    expect(set.rdateCount()).toBe(0);
    expect(set.exdateCount()).toBe(0);
  });
});

describe('RRuleSet complex scenarios', () => {
  it('should handle business days excluding holidays', () => {
    const set = new RRuleSet();

    // Include: Weekdays (Mon-Fri) for January 2024
    set.rrule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      until: new Date('2024-01-31T23:59:59Z'),
      byDay: ['MO', 'TU', 'WE', 'TH', 'FR'],
    });

    // Exclude: New Year's Day
    set.exdate(new Date('2024-01-01T00:00:00Z'));

    const dates = set.all();

    // Should have weekdays in January minus New Year's Day
    expect(dates.length).toBeGreaterThan(15);

    // First date should not be Jan 1
    expect(dates[0].getUTCDate()).not.toBe(1);
  });

  it('should chain method calls', () => {
    const set = new RRuleSet()
      .rrule('FREQ=DAILY;COUNT=5')
      .rdate(new Date('2024-01-10T00:00:00Z'))
      .exdate(new Date('2024-01-02T00:00:00Z'));

    expect(set.rruleCount()).toBe(1);
    expect(set.rdateCount()).toBe(1);
    expect(set.exdateCount()).toBe(1);
  });
});
