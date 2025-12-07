/**
 * Type definitions for RRULE Engine
 */

export type Frequency = 'YEARLY' | 'MONTHLY' | 'WEEKLY' | 'DAILY' | 'HOURLY' | 'MINUTELY' | 'SECONDLY';

export type Weekday = 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU';

export interface RRuleOptions {
  freq: Frequency;
  dtstart?: Date;
  until?: Date;
  count?: number;
  interval?: number;
  byMonth?: number[];
  byMonthDay?: number[];
  byDay?: Weekday[];
  byHour?: number[];
  byMinute?: number[];
  bySecond?: number[];
  bySetPos?: number[];
  byYearDay?: number[];
  byWeekNo?: number[];
  wkst?: Weekday;
  tzid?: string; // IANA timezone identifier (e.g., "America/New_York")
}

export interface Token {
  type: 'KEY' | 'VALUE' | 'SEPARATOR' | 'EOF' | 'ERROR';
  value: string;
  position: number;
}

export interface SafetyConfig {
  maxIterations: number;
  maxDuration: number; // in years
  timeout: number; // in milliseconds
  maxInputLength: number;
}

export const DEFAULT_SAFETY_CONFIG: SafetyConfig = {
  maxIterations: 730, // 2 years of daily events
  maxDuration: 5, // 5 years from start date
  timeout: 50, // 50ms per operation
  maxInputLength: 2000,
};

export class RRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RRuleError';
  }
}

export class SecurityError extends RRuleError {
  constructor(message: string) {
    super(message);
    this.name = 'SecurityError';
  }
}

export class ParseError extends RRuleError {
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}

export class SafetyLimitError extends RRuleError {
  constructor(message: string) {
    super(message);
    this.name = 'SafetyLimitError';
  }
}
