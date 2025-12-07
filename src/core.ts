/**
 * Core RRule class
 * Main entry point for RRULE parsing and date generation
 */

import type { RRuleOptions, SafetyConfig } from './types';
import { DEFAULT_SAFETY_CONFIG } from './types';
import { parseRRule } from './parser';
import { RRuleIterator } from './iterator';
import { SafetyController } from './safetyLimits';
import { LRUCache } from './cache';
import { toText as convertToText } from './toText';

// Global cache for parsed RRULE strings
const globalCache = new LRUCache(100);

export class RRule {
  private options: RRuleOptions;
  private safetyConfig: SafetyConfig;
  private static cache = globalCache;

  constructor(options: RRuleOptions | string, safetyConfig?: Partial<SafetyConfig>) {
    // Parse RRULE string or use options directly
    if (typeof options === 'string') {
      // Check cache first
      const cached = RRule.cache.get(options);
      if (cached) {
        this.options = cached;
      } else {
        this.options = parseRRule(options, safetyConfig?.maxInputLength);
        RRule.cache.set(options, this.options);
      }
    } else {
      this.options = options;
    }

    // Merge safety config with defaults
    this.safetyConfig = {
      ...DEFAULT_SAFETY_CONFIG,
      ...safetyConfig,
    };

    // Set default dtstart if not provided
    if (!this.options.dtstart) {
      this.options.dtstart = new Date();
    }
  }

  /**
   * Get all dates (up to COUNT or UNTIL limit)
   * WARNING: This can consume a lot of memory for large recurrence sets
   * Consider using iterator() instead for large sets
   */
  all(): Date[] {
    const dates: Date[] = [];
    for (const date of this.iterator()) {
      dates.push(date);
    }
    return dates;
  }

  /**
   * Get first N dates
   */
  take(n: number): Date[] {
    const dates: Date[] = [];
    let count = 0;
    for (const date of this.iterator()) {
      dates.push(date);
      count++;
      if (count >= n) {
        break;
      }
    }
    return dates;
  }

  /**
   * Get the first date
   */
  first(): Date | null {
    const dates = this.take(1);
    return dates.length > 0 ? dates[0] : null;
  }

  /**
   * Get dates between two dates
   */
  between(after: Date, before: Date, includeEnds: boolean = false): Date[] {
    const dates: Date[] = [];
    for (const date of this.iterator()) {
      const isAfter = includeEnds ? date >= after : date > after;
      const isBefore = includeEnds ? date <= before : date < before;

      if (isAfter && isBefore) {
        dates.push(date);
      }

      if (date > before) {
        break;
      }
    }
    return dates;
  }

  /**
   * Get iterator for lazy evaluation
   * This is the recommended way to iterate over large recurrence sets
   */
  *iterator(): Generator<Date, void, unknown> {
    const safetyController = new SafetyController(this.safetyConfig, this.options.dtstart!);
    const iterator = new RRuleIterator(this.options, safetyController);
    yield* iterator.generate();
  }

  /**
   * Get the RRULE options
   */
  getOptions(): Readonly<RRuleOptions> {
    return { ...this.options };
  }

  /**
   * Convert to human-readable text
   */
  toText(options?: { language?: 'en' | 'ko' }): string {
    return convertToText(this.options, options);
  }

  /**
   * Convert to RRULE string
   */
  toString(): string {
    const parts: string[] = [];

    // FREQ (required)
    parts.push(`FREQ=${this.options.freq}`);

    // Optional parameters
    if (this.options.dtstart) {
      parts.push(`DTSTART=${this.formatDate(this.options.dtstart)}`);
    }
    if (this.options.until) {
      parts.push(`UNTIL=${this.formatDate(this.options.until)}`);
    }
    if (this.options.count !== undefined) {
      parts.push(`COUNT=${this.options.count}`);
    }
    if (this.options.interval !== undefined && this.options.interval !== 1) {
      parts.push(`INTERVAL=${this.options.interval}`);
    }
    if (this.options.byMonth) {
      parts.push(`BYMONTH=${this.options.byMonth.join(',')}`);
    }
    if (this.options.byMonthDay) {
      parts.push(`BYMONTHDAY=${this.options.byMonthDay.join(',')}`);
    }
    if (this.options.byDay) {
      parts.push(`BYDAY=${this.options.byDay.join(',')}`);
    }
    if (this.options.byHour) {
      parts.push(`BYHOUR=${this.options.byHour.join(',')}`);
    }
    if (this.options.byMinute) {
      parts.push(`BYMINUTE=${this.options.byMinute.join(',')}`);
    }
    if (this.options.bySecond) {
      parts.push(`BYSECOND=${this.options.bySecond.join(',')}`);
    }
    if (this.options.bySetPos) {
      parts.push(`BYSETPOS=${this.options.bySetPos.join(',')}`);
    }
    if (this.options.byYearDay) {
      parts.push(`BYYEARDAY=${this.options.byYearDay.join(',')}`);
    }
    if (this.options.byWeekNo) {
      parts.push(`BYWEEKNO=${this.options.byWeekNo.join(',')}`);
    }
    if (this.options.wkst) {
      parts.push(`WKST=${this.options.wkst}`);
    }
    if (this.options.tzid) {
      parts.push(`TZID=${this.options.tzid}`);
    }

    return parts.join(';');
  }

  /**
   * Format date to iCalendar format (YYYYMMDDTHHMMSSZ)
   */
  private formatDate(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hour = String(date.getUTCHours()).padStart(2, '0');
    const minute = String(date.getUTCMinutes()).padStart(2, '0');
    const second = String(date.getUTCSeconds()).padStart(2, '0');
    return `${year}${month}${day}T${hour}${minute}${second}Z`;
  }

  /**
   * Clear the global cache
   */
  static clearCache(): void {
    RRule.cache.clear();
  }

  /**
   * Get cache size
   */
  static getCacheSize(): number {
    return RRule.cache.size();
  }
}
