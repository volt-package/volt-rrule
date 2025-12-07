/**
 * RRULE Parser
 * Converts RRULE string to RRuleOptions object
 */

import { Tokenizer } from './tokenizer';
import type { RRuleOptions, Frequency, Weekday } from './types';
import { ParseError } from './types';

export class RRuleParser {
  private tokenizer: Tokenizer;

  constructor(rruleString: string, maxLength?: number) {
    this.tokenizer = new Tokenizer(rruleString, maxLength);
  }

  /**
   * Parse RRULE string into RRuleOptions
   */
  parse(): RRuleOptions {
    const options: Partial<RRuleOptions> = {};

    while (!this.tokenizer.isEnd()) {
      const keyToken = this.tokenizer.next();

      // End of input
      if (keyToken.type === 'EOF') {
        break;
      }

      // Skip separators at the start
      if (keyToken.type === 'SEPARATOR') {
        continue;
      }

      // Expect a KEY
      if (keyToken.type !== 'KEY') {
        throw new ParseError(`Expected KEY at position ${keyToken.position}, got ${keyToken.type}`);
      }

      // Expect '=' separator
      const separator = this.tokenizer.next();
      if (separator.type !== 'SEPARATOR' || separator.value !== '=') {
        throw new ParseError(`Expected '=' at position ${separator.position}`);
      }

      // Get value
      const valueToken = this.tokenizer.next();
      if (valueToken.type !== 'VALUE') {
        throw new ParseError(`Expected VALUE at position ${valueToken.position}`);
      }

      // Parse key-value pair
      this.parseKeyValue(options, keyToken.value, valueToken.value);

      // Optional semicolon separator
      const next = this.tokenizer.peek();
      if (next.type === 'SEPARATOR' && next.value === ';') {
        this.tokenizer.next();
      }
    }

    // Validate required fields
    if (!options.freq) {
      throw new ParseError('FREQ is required');
    }

    return options as RRuleOptions;
  }

  private parseKeyValue(options: Partial<RRuleOptions>, key: string, value: string): void {
    switch (key) {
      case 'FREQ':
        options.freq = this.parseFrequency(value);
        break;
      case 'DTSTART':
        options.dtstart = this.parseDate(value);
        break;
      case 'UNTIL':
        options.until = this.parseDate(value);
        break;
      case 'COUNT':
        options.count = this.parseInt(value, 'COUNT');
        break;
      case 'INTERVAL':
        options.interval = this.parseInt(value, 'INTERVAL');
        break;
      case 'BYMONTH':
        options.byMonth = this.parseIntArray(value, 'BYMONTH');
        break;
      case 'BYMONTHDAY':
        options.byMonthDay = this.parseIntArray(value, 'BYMONTHDAY');
        break;
      case 'BYDAY':
        options.byDay = this.parseWeekdayArray(value);
        break;
      case 'BYHOUR':
        options.byHour = this.parseIntArray(value, 'BYHOUR');
        break;
      case 'BYMINUTE':
        options.byMinute = this.parseIntArray(value, 'BYMINUTE');
        break;
      case 'BYSECOND':
        options.bySecond = this.parseIntArray(value, 'BYSECOND');
        break;
      case 'BYSETPOS':
        options.bySetPos = this.parseIntArray(value, 'BYSETPOS');
        break;
      case 'BYYEARDAY':
        options.byYearDay = this.parseIntArray(value, 'BYYEARDAY');
        break;
      case 'BYWEEKNO':
        options.byWeekNo = this.parseIntArray(value, 'BYWEEKNO');
        break;
      case 'WKST':
        options.wkst = this.parseWeekday(value);
        break;
      case 'TZID':
        options.tzid = value;
        break;
      default:
        // Unknown keys are ignored (per RFC 5545)
        break;
    }
  }

  private parseFrequency(value: string): Frequency {
    const freq = value.toUpperCase() as Frequency;
    const validFreqs: Frequency[] = ['YEARLY', 'MONTHLY', 'WEEKLY', 'DAILY', 'HOURLY', 'MINUTELY', 'SECONDLY'];
    if (!validFreqs.includes(freq)) {
      throw new ParseError(`Invalid FREQ value: ${value}`);
    }
    return freq;
  }

  private parseDate(value: string): Date {
    // Support both ISO format and iCalendar format (YYYYMMDDTHHMMSS[Z])
    const isoMatch = /^(\d{4})-?(\d{2})-?(\d{2})T(\d{2}):?(\d{2}):?(\d{2})Z?$/.exec(value);
    if (isoMatch) {
      const [, year, month, day, hour, minute, second] = isoMatch;
      return new Date(Date.UTC(+year, +month - 1, +day, +hour, +minute, +second));
    }

    const icalMatch = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z?$/.exec(value);
    if (icalMatch) {
      const [, year, month, day, hour, minute, second] = icalMatch;
      return new Date(Date.UTC(+year, +month - 1, +day, +hour, +minute, +second));
    }

    throw new ParseError(`Invalid date format: ${value}`);
  }

  private parseInt(value: string, key: string): number {
    const num = Number.parseInt(value, 10);
    if (Number.isNaN(num)) {
      throw new ParseError(`Invalid ${key} value: ${value}`);
    }
    return num;
  }

  private parseIntArray(value: string, key: string): number[] {
    return value.split(',').map((v) => {
      const num = this.parseInt(v.trim(), key);
      return num;
    });
  }

  private parseWeekday(value: string): Weekday {
    const weekday = value.toUpperCase() as Weekday;
    const validWeekdays: Weekday[] = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
    if (!validWeekdays.includes(weekday)) {
      throw new ParseError(`Invalid weekday value: ${value}`);
    }
    return weekday;
  }

  private parseWeekdayArray(value: string): Weekday[] {
    return value.split(',').map((v) => this.parseWeekday(v.trim()));
  }
}

/**
 * Convenience function to parse RRULE string
 */
export function parseRRule(rruleString: string, maxLength?: number): RRuleOptions {
  const parser = new RRuleParser(rruleString, maxLength);
  return parser.parse();
}
