/**
 * RRuleSet - Combine multiple RRules, dates, and exclusions
 * Implements RFC 5545 RRULE, RDATE, EXRULE, EXDATE functionality
 */

import { RRule } from './core';
import type { RRuleOptions } from './types';

export class RRuleSet {
  private rrules: RRule[] = [];
  private rdates: Date[] = [];
  private exrules: RRule[] = [];
  private exdates: Date[] = [];

  /**
   * Add an inclusion RRULE
   */
  rrule(rrule: RRule | RRuleOptions | string): RRuleSet {
    if (rrule instanceof RRule) {
      this.rrules.push(rrule);
    } else {
      this.rrules.push(new RRule(rrule));
    }
    return this;
  }

  /**
   * Add an inclusion date
   */
  rdate(date: Date): RRuleSet {
    this.rdates.push(new Date(date.getTime()));
    return this;
  }

  /**
   * Add an exclusion RRULE
   */
  exrule(rrule: RRule | RRuleOptions | string): RRuleSet {
    if (rrule instanceof RRule) {
      this.exrules.push(rrule);
    } else {
      this.exrules.push(new RRule(rrule));
    }
    return this;
  }

  /**
   * Add an exclusion date
   */
  exdate(date: Date): RRuleSet {
    this.exdates.push(new Date(date.getTime()));
    return this;
  }

  /**
   * Get all dates
   * WARNING: Can consume a lot of memory for large sets
   */
  all(limit?: number): Date[] {
    const dates: Date[] = [];
    let count = 0;

    for (const date of this.iterator()) {
      dates.push(date);
      count++;
      if (limit && count >= limit) {
        break;
      }
    }

    return dates;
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
   * Get the first date
   */
  first(): Date | null {
    for (const date of this.iterator()) {
      return date;
    }
    return null;
  }

  /**
   * Iterator for lazy evaluation
   */
  *iterator(): Generator<Date, void, unknown> {
    // Collect all inclusion dates
    const inclusionDates = new Set<number>();

    // Add dates from all RRULEs
    for (const rrule of this.rrules) {
      for (const date of rrule.iterator()) {
        inclusionDates.add(date.getTime());
      }
    }

    // Add manual RDATEs
    for (const date of this.rdates) {
      inclusionDates.add(date.getTime());
    }

    // Collect all exclusion dates
    const exclusionDates = new Set<number>();

    // Add dates from all EXRULEs
    for (const exrule of this.exrules) {
      for (const date of exrule.iterator()) {
        exclusionDates.add(date.getTime());
      }
    }

    // Add manual EXDATEs
    for (const date of this.exdates) {
      exclusionDates.add(date.getTime());
    }

    // Yield inclusion dates that are not in exclusion set
    // Sort dates chronologically
    const sortedDates = Array.from(inclusionDates)
      .filter((timestamp) => !exclusionDates.has(timestamp))
      .sort((a, b) => a - b);

    for (const timestamp of sortedDates) {
      yield new Date(timestamp);
    }
  }

  /**
   * Get the number of RRULEs
   */
  rruleCount(): number {
    return this.rrules.length;
  }

  /**
   * Get the number of RDATEs
   */
  rdateCount(): number {
    return this.rdates.length;
  }

  /**
   * Get the number of EXRULEs
   */
  exruleCount(): number {
    return this.exrules.length;
  }

  /**
   * Get the number of EXDATEs
   */
  exdateCount(): number {
    return this.exdates.length;
  }

  /**
   * Convert to string representation
   */
  toString(): string {
    const parts: string[] = [];

    for (const rrule of this.rrules) {
      parts.push(`RRULE:${rrule.toString()}`);
    }

    for (const rdate of this.rdates) {
      parts.push(`RDATE:${this.formatDate(rdate)}`);
    }

    for (const exrule of this.exrules) {
      parts.push(`EXRULE:${exrule.toString()}`);
    }

    for (const exdate of this.exdates) {
      parts.push(`EXDATE:${this.formatDate(exdate)}`);
    }

    return parts.join('\n');
  }

  /**
   * Format date to iCalendar format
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
   * Clear all rules and dates
   */
  clear(): void {
    this.rrules = [];
    this.rdates = [];
    this.exrules = [];
    this.exdates = [];
  }
}
