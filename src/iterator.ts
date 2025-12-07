/**
 * Iterator implementation for generating recurring dates
 * Uses Generator pattern for lazy evaluation (O(1) memory)
 */

import type { RRuleOptions } from './types';
import { SafetyController } from './safetyLimits';
import {
  addYears,
  addMonths,
  addWeeks,
  addDays,
  addHours,
  addMinutes,
  addSeconds,
  cloneDate,
  getYearDay,
  getWeekNumber,
  getDaysInYear,
  getWeeksInYear,
  getWeekEnd,
} from './utils';

export class RRuleIterator {
  private options: RRuleOptions;
  private safetyController: SafetyController;

  constructor(options: RRuleOptions, safetyController: SafetyController) {
    this.options = options;
    this.safetyController = safetyController;
  }

  /**
   * Generate dates using Iterator Pattern
   */
  *generate(): Generator<Date, void, unknown> {
    // Use period-based generation if:
    // - BYSETPOS is present, or
    // - BYYEARDAY/BYWEEKNO are present (they generate multiple dates per period)
    const needsPeriodGeneration =
      (this.options.bySetPos && this.options.bySetPos.length > 0) ||
      (this.options.byYearDay && this.options.byYearDay.length > 0) ||
      (this.options.byWeekNo && this.options.byWeekNo.length > 0);

    if (needsPeriodGeneration) {
      yield* this.generateWithSetPos();
    } else {
      yield* this.generateSimple();
    }
  }

  /**
   * Simple generation without BYSETPOS (original logic)
   */
  private *generateSimple(): Generator<Date, void, unknown> {
    const startDate = this.options.dtstart || new Date();
    const interval = this.options.interval || 1;
    let currentDate = cloneDate(startDate);
    let count = 0;

    while (true) {
      // Safety check
      this.safetyController.check(currentDate);

      // Check COUNT limit
      if (this.options.count !== undefined && count >= this.options.count) {
        break;
      }

      // Check UNTIL limit
      if (this.options.until && currentDate > this.options.until) {
        break;
      }

      // Apply filters (BYDAY, BYMONTH, etc.)
      if (this.matchesFilters(currentDate)) {
        yield cloneDate(currentDate);
        count++;
      }

      // Calculate next date
      currentDate = this.getNextDate(currentDate, interval);
    }
  }

  /**
   * Generate dates with BYSETPOS filter
   * Collects all dates in a period, then applies BYSETPOS
   */
  private *generateWithSetPos(): Generator<Date, void, unknown> {
    const startDate = this.options.dtstart || new Date();
    const interval = this.options.interval || 1;
    let count = 0;
    let periodStart = cloneDate(startDate);

    while (true) {
      // Safety check
      this.safetyController.check(periodStart);

      // Check COUNT limit
      if (this.options.count !== undefined && count >= this.options.count) {
        break;
      }

      // Check UNTIL limit
      if (this.options.until && periodStart > this.options.until) {
        break;
      }

      // Collect all dates in this period
      const periodDates = this.collectPeriodDates(periodStart);

      // Apply BYSETPOS filter
      const filteredDates = this.applySetPos(periodDates);

      // Yield filtered dates
      for (const date of filteredDates) {
        if (this.options.count !== undefined && count >= this.options.count) {
          return;
        }
        if (this.options.until && date > this.options.until) {
          return;
        }

        yield cloneDate(date);
        count++;
      }

      // Move to next period
      periodStart = this.getNextDate(periodStart, interval);
    }
  }

  /**
   * Collect all dates that match filters in one period
   */
  private collectPeriodDates(periodStart: Date): Date[] {
    const dates: Date[] = [];
    const periodEnd = this.getPeriodEnd(periodStart);

    // For each potential date in the period, check if it matches filters
    let currentDate = cloneDate(periodStart);

    while (currentDate <= periodEnd) {
      if (this.matchesFilters(currentDate)) {
        dates.push(cloneDate(currentDate));
      }

      // Move to next smallest unit within the period
      currentDate = this.getNextPeriodDate(currentDate);
    }

    return dates;
  }

  /**
   * Get the end of current period based on frequency
   */
  private getPeriodEnd(periodStart: Date): Date {
    switch (this.options.freq) {
      case 'YEARLY':
        return new Date(Date.UTC(periodStart.getUTCFullYear(), 11, 31, 23, 59, 59, 999));
      case 'MONTHLY': {
        const year = periodStart.getUTCFullYear();
        const month = periodStart.getUTCMonth();
        return new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));
      }
      case 'WEEKLY':
        // Use WKST to determine week end
        return getWeekEnd(periodStart, this.options.wkst);
      case 'DAILY':
        return addDays(periodStart, 0); // Same day
      default:
        // For HOURLY, MINUTELY, SECONDLY - use same unit
        return cloneDate(periodStart);
    }
  }

  /**
   * Get next date within a period (smallest increment based on BY* rules)
   */
  private getNextPeriodDate(date: Date): Date {
    // Increment by the smallest BY* unit present
    if (this.options.bySecond) {
      return addSeconds(date, 1);
    } else if (this.options.byMinute) {
      return addMinutes(date, 1);
    } else if (this.options.byHour) {
      return addHours(date, 1);
    } else if (this.options.byDay || this.options.byMonthDay || this.options.byYearDay) {
      return addDays(date, 1);
    } else if (this.options.byWeekNo) {
      return addWeeks(date, 1);
    } else if (this.options.byMonth) {
      return addMonths(date, 1);
    } else {
      // Default to daily increment
      return addDays(date, 1);
    }
  }

  /**
   * Apply BYSETPOS filter to a list of dates
   */
  private applySetPos(dates: Date[]): Date[] {
    if (!this.options.bySetPos || this.options.bySetPos.length === 0) {
      return dates;
    }

    const result: Date[] = [];
    const totalDates = dates.length;

    for (const pos of this.options.bySetPos) {
      let index: number;

      if (pos > 0) {
        // Positive: 1 = first, 2 = second, etc.
        index = pos - 1;
      } else {
        // Negative: -1 = last, -2 = second to last, etc.
        index = totalDates + pos;
      }

      if (index >= 0 && index < totalDates) {
        result.push(dates[index]);
      }
    }

    // Sort results by date
    return result.sort((a, b) => a.getTime() - b.getTime());
  }

  /**
   * Get next date based on frequency
   */
  private getNextDate(date: Date, interval: number): Date {
    switch (this.options.freq) {
      case 'YEARLY':
        return addYears(date, interval);
      case 'MONTHLY':
        return addMonths(date, interval);
      case 'WEEKLY':
        return addWeeks(date, interval);
      case 'DAILY':
        return addDays(date, interval);
      case 'HOURLY':
        return addHours(date, interval);
      case 'MINUTELY':
        return addMinutes(date, interval);
      case 'SECONDLY':
        return addSeconds(date, interval);
      default:
        throw new Error(`Unsupported frequency: ${this.options.freq}`);
    }
  }

  /**
   * Check if date matches all filters (except BYSETPOS which is applied differently)
   */
  private matchesFilters(date: Date): boolean {
    // BYMONTH filter
    if (this.options.byMonth && this.options.byMonth.length > 0) {
      const month = date.getUTCMonth() + 1; // 1-12
      if (!this.options.byMonth.includes(month)) {
        return false;
      }
    }

    // BYMONTHDAY filter
    if (this.options.byMonthDay && this.options.byMonthDay.length > 0) {
      const day = date.getUTCDate();
      if (!this.options.byMonthDay.includes(day)) {
        return false;
      }
    }

    // BYDAY filter
    if (this.options.byDay && this.options.byDay.length > 0) {
      const dayOfWeek = this.getDayOfWeek(date);
      if (!this.options.byDay.includes(dayOfWeek)) {
        return false;
      }
    }

    // BYHOUR filter
    if (this.options.byHour && this.options.byHour.length > 0) {
      const hour = date.getUTCHours();
      if (!this.options.byHour.includes(hour)) {
        return false;
      }
    }

    // BYMINUTE filter
    if (this.options.byMinute && this.options.byMinute.length > 0) {
      const minute = date.getUTCMinutes();
      if (!this.options.byMinute.includes(minute)) {
        return false;
      }
    }

    // BYSECOND filter
    if (this.options.bySecond && this.options.bySecond.length > 0) {
      const second = date.getUTCSeconds();
      if (!this.options.bySecond.includes(second)) {
        return false;
      }
    }

    // BYYEARDAY filter (day of year 1-366, negative from end)
    if (this.options.byYearDay && this.options.byYearDay.length > 0) {
      const yearDay = getYearDay(date);
      const daysInYear = getDaysInYear(date.getUTCFullYear());

      const matches = this.options.byYearDay.some((requestedDay) => {
        if (requestedDay > 0) {
          return yearDay === requestedDay;
        } else {
          // Negative: count from end (-1 = last day, -2 = second to last, etc.)
          return yearDay === daysInYear + requestedDay + 1;
        }
      });

      if (!matches) {
        return false;
      }
    }

    // BYWEEKNO filter (ISO week number 1-53, negative from end)
    if (this.options.byWeekNo && this.options.byWeekNo.length > 0) {
      const weekNo = getWeekNumber(date, this.options.wkst);
      const weeksInYear = getWeeksInYear(date.getUTCFullYear());

      const matches = this.options.byWeekNo.some((requestedWeek) => {
        if (requestedWeek > 0) {
          return weekNo === requestedWeek;
        } else {
          // Negative: count from end (-1 = last week, -2 = second to last, etc.)
          return weekNo === weeksInYear + requestedWeek + 1;
        }
      });

      if (!matches) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get day of week as Weekday string
   */
  private getDayOfWeek(date: Date): 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA' | 'SU' {
    const days: Array<'SU' | 'MO' | 'TU' | 'WE' | 'TH' | 'FR' | 'SA'> = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    return days[date.getUTCDay()];
  }
}
