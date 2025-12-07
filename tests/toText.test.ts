/**
 * toText() tests
 */

import { describe, it, expect } from 'bun:test';
import { RRule } from '../src/core';
import { toText } from '../src/toText';

describe('toText() English output', () => {
  it('should convert simple daily recurrence', () => {
    const rrule = new RRule('FREQ=DAILY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('every day');
  });

  it('should convert simple weekly recurrence', () => {
    const rrule = new RRule('FREQ=WEEKLY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('every week');
  });

  it('should convert simple monthly recurrence', () => {
    const rrule = new RRule('FREQ=MONTHLY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('every month');
  });

  it('should convert simple yearly recurrence', () => {
    const rrule = new RRule('FREQ=YEARLY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('every year');
  });

  it('should handle interval', () => {
    const rrule = new RRule('FREQ=DAILY;INTERVAL=2;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('every 2 days');
  });

  it('should handle BYDAY', () => {
    const rrule = new RRule('FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('Monday');
    expect(text).toContain('Wednesday');
    expect(text).toContain('Friday');
  });

  it('should handle BYMONTH', () => {
    const rrule = new RRule('FREQ=YEARLY;BYMONTH=1,6,12;COUNT=3');
    const text = rrule.toText();
    expect(text).toContain('January');
    expect(text).toContain('June');
    expect(text).toContain('December');
  });

  it('should handle COUNT', () => {
    const rrule = new RRule('FREQ=DAILY;COUNT=10');
    const text = rrule.toText();
    expect(text).toContain('10 times');
  });

  it('should handle UNTIL', () => {
    const rrule = new RRule({
      freq: 'DAILY',
      dtstart: new Date('2024-01-01T00:00:00Z'),
      until: new Date('2024-12-31T23:59:59Z'),
    });
    const text = rrule.toText();
    expect(text).toContain('until');
    expect(text).toContain('2024');
  });

  it('should handle BYSETPOS with last occurrence', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYDAY=FR;BYSETPOS=-1;COUNT=3');
    const text = rrule.toText();
    expect(text).toContain('last');
    expect(text).toContain('Friday');
  });

  it('should handle BYSETPOS with first occurrence', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYDAY=MO;BYSETPOS=1;COUNT=3');
    const text = rrule.toText();
    expect(text).toContain('1st');
    expect(text).toContain('Monday');
  });

  it('should handle BYMONTHDAY', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYMONTHDAY=1,15;COUNT=3');
    const text = rrule.toText();
    expect(text).toContain('1st');
    expect(text).toContain('15th');
  });

  it('should handle complex recurrence', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYMONTH=6,12;BYDAY=FR;BYSETPOS=-1;COUNT=2');
    const text = rrule.toText();
    expect(text).toContain('month');
    expect(text).toContain('June');
    expect(text).toContain('December');
    expect(text).toContain('last');
    expect(text).toContain('Friday');
  });
});

describe('toText() Korean output', () => {
  it('should convert simple daily recurrence in Korean', () => {
    const rrule = new RRule('FREQ=DAILY;COUNT=5');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('매일');
  });

  it('should convert simple weekly recurrence in Korean', () => {
    const rrule = new RRule('FREQ=WEEKLY;COUNT=5');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('매주');
  });

  it('should convert simple monthly recurrence in Korean', () => {
    const rrule = new RRule('FREQ=MONTHLY;COUNT=5');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('매월');
  });

  it('should convert simple yearly recurrence in Korean', () => {
    const rrule = new RRule('FREQ=YEARLY;COUNT=5');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('매년');
  });

  it('should handle interval in Korean', () => {
    const rrule = new RRule('FREQ=DAILY;INTERVAL=2;COUNT=5');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('2일마다');
  });

  it('should handle BYDAY in Korean', () => {
    const rrule = new RRule('FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=5');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('월요일');
    expect(text).toContain('수요일');
    expect(text).toContain('금요일');
  });

  it('should handle BYMONTH in Korean', () => {
    const rrule = new RRule('FREQ=YEARLY;BYMONTH=1,6,12;COUNT=3');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('1월');
    expect(text).toContain('6월');
    expect(text).toContain('12월');
  });

  it('should handle COUNT in Korean', () => {
    const rrule = new RRule('FREQ=DAILY;COUNT=10');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('10회');
  });

  it('should handle BYSETPOS with last occurrence in Korean', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYDAY=FR;BYSETPOS=-1;COUNT=3');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('마지막');
    expect(text).toContain('금요일');
  });

  it('should handle BYSETPOS with first occurrence in Korean', () => {
    const rrule = new RRule('FREQ=MONTHLY;BYDAY=MO;BYSETPOS=1;COUNT=3');
    const text = rrule.toText({ language: 'ko' });
    expect(text).toContain('첫 번째');
    expect(text).toContain('월요일');
  });
});

describe('toText() standalone function', () => {
  it('should work as standalone function', () => {
    const options = {
      freq: 'DAILY' as const,
      count: 5,
    };
    const text = toText(options);
    expect(text).toContain('every day');
  });

  it('should work with Korean language option', () => {
    const options = {
      freq: 'WEEKLY' as const,
      count: 5,
    };
    const text = toText(options, { language: 'ko' });
    expect(text).toContain('매주');
  });
});

describe('toText() edge cases', () => {
  it('should handle HOURLY frequency', () => {
    const rrule = new RRule('FREQ=HOURLY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('hour');
  });

  it('should handle MINUTELY frequency', () => {
    const rrule = new RRule('FREQ=MINUTELY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('minute');
  });

  it('should handle SECONDLY frequency', () => {
    const rrule = new RRule('FREQ=SECONDLY;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('second');
  });

  it('should handle BYHOUR', () => {
    const rrule = new RRule('FREQ=DAILY;BYHOUR=9,17;COUNT=5');
    const text = rrule.toText();
    expect(text).toContain('9:00');
    expect(text).toContain('17:00');
  });

  it('should handle BYYEARDAY', () => {
    const rrule = new RRule('FREQ=YEARLY;BYYEARDAY=1,100;COUNT=2');
    const text = rrule.toText();
    expect(text).toContain('day');
    expect(text).toContain('year');
  });

  it('should handle BYWEEKNO', () => {
    const rrule = new RRule('FREQ=YEARLY;BYWEEKNO=1,20;COUNT=2');
    const text = rrule.toText();
    expect(text).toContain('week');
  });
});
