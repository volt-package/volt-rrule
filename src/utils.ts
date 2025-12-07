/**
 * Utility functions for date calculations
 */

/**
 * Check if a year is a leap year
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Check if a date is February 29th
 */
export function isFeb29(date: Date): boolean {
  return date.getUTCMonth() === 1 && date.getUTCDate() === 29;
}

/**
 * Get the last day of a month
 */
export function getLastDayOfMonth(year: number, month: number): number {
  // month is 0-indexed (0 = January, 11 = December)
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/**
 * Adjust date for leap year logic
 * If the original date is Feb 29 and the target year is not a leap year,
 * return Feb 28 instead
 */
export function adjustForLeapYear(originalDate: Date, targetYear: number): Date {
  if (!isFeb29(originalDate)) {
    return new Date(
      Date.UTC(
        targetYear,
        originalDate.getUTCMonth(),
        originalDate.getUTCDate(),
        originalDate.getUTCHours(),
        originalDate.getUTCMinutes(),
        originalDate.getUTCSeconds(),
        originalDate.getUTCMilliseconds()
      )
    );
  }

  // Original date is Feb 29
  if (isLeapYear(targetYear)) {
    // Target year is also a leap year, use Feb 29
    return new Date(
      Date.UTC(
        targetYear,
        1,
        29,
        originalDate.getUTCHours(),
        originalDate.getUTCMinutes(),
        originalDate.getUTCSeconds(),
        originalDate.getUTCMilliseconds()
      )
    );
  } else {
    // Target year is not a leap year, use Feb 28
    return new Date(
      Date.UTC(
        targetYear,
        1,
        28,
        originalDate.getUTCHours(),
        originalDate.getUTCMinutes(),
        originalDate.getUTCSeconds(),
        originalDate.getUTCMilliseconds()
      )
    );
  }
}

/**
 * Add years to a date with leap year correction
 */
export function addYears(date: Date, years: number): Date {
  const targetYear = date.getUTCFullYear() + years;
  return adjustForLeapYear(date, targetYear);
}

/**
 * Add months to a date
 */
export function addMonths(date: Date, months: number): Date {
  const newDate = new Date(date);
  const currentMonth = newDate.getUTCMonth();
  const currentYear = newDate.getUTCFullYear();
  const currentDay = newDate.getUTCDate();

  const totalMonths = currentMonth + months;
  const newYear = currentYear + Math.floor(totalMonths / 12);
  const newMonth = ((totalMonths % 12) + 12) % 12;

  // Handle day overflow (e.g., Jan 31 + 1 month = Feb 28/29)
  const lastDayOfNewMonth = getLastDayOfMonth(newYear, newMonth);
  const newDay = Math.min(currentDay, lastDayOfNewMonth);

  newDate.setUTCFullYear(newYear, newMonth, newDay);
  return newDate;
}

/**
 * Add weeks to a date
 */
export function addWeeks(date: Date, weeks: number): Date {
  return addDays(date, weeks * 7);
}

/**
 * Add days to a date
 */
export function addDays(date: Date, days: number): Date {
  const newDate = new Date(date);
  newDate.setUTCDate(newDate.getUTCDate() + days);
  return newDate;
}

/**
 * Add hours to a date
 */
export function addHours(date: Date, hours: number): Date {
  const newDate = new Date(date);
  newDate.setUTCHours(newDate.getUTCHours() + hours);
  return newDate;
}

/**
 * Add minutes to a date
 */
export function addMinutes(date: Date, minutes: number): Date {
  const newDate = new Date(date);
  newDate.setUTCMinutes(newDate.getUTCMinutes() + minutes);
  return newDate;
}

/**
 * Add seconds to a date
 */
export function addSeconds(date: Date, seconds: number): Date {
  const newDate = new Date(date);
  newDate.setUTCSeconds(newDate.getUTCSeconds() + seconds);
  return newDate;
}

/**
 * Clone a date
 */
export function cloneDate(date: Date): Date {
  return new Date(date.getTime());
}

/**
 * Get the day of the year (1-366)
 * Returns negative values from the end of the year (-1 = Dec 31, -2 = Dec 30, etc.)
 */
export function getYearDay(date: Date): number {
  const start = new Date(Date.UTC(date.getUTCFullYear(), 0, 0));
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

/**
 * Get ISO week number (1-53)
 * Based on ISO 8601 standard, with configurable week start
 */
export function getWeekNumber(date: Date, wkst: string = 'MO'): number {
  const target = new Date(date.getTime());

  // Get week start offset (0 = Monday, 1 = Tuesday, ..., 6 = Sunday)
  const wkstOffset = getWeekdayOffset(wkst);

  // Adjust to week start
  const dayNum = (target.getUTCDay() - wkstOffset + 7) % 7;
  target.setUTCDate(target.getUTCDate() - dayNum + 3); // Thursday of this week

  // January 4th is always in week 1
  const jan4 = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const weekDiff = (target.getTime() - jan4.getTime()) / (7 * 24 * 60 * 60 * 1000);

  return 1 + Math.round(weekDiff);
}

/**
 * Convert weekday string to offset (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
 */
export function getWeekdayOffset(weekday: string): number {
  const weekdays: { [key: string]: number } = {
    SU: 0,
    MO: 1,
    TU: 2,
    WE: 3,
    TH: 4,
    FR: 5,
    SA: 6,
  };
  return weekdays[weekday] ?? 1; // Default to Monday
}

/**
 * Get the start of the week for a given date
 */
export function getWeekStart(date: Date, wkst: string = 'MO'): Date {
  const wkstOffset = getWeekdayOffset(wkst);
  const currentDay = date.getUTCDay();
  const daysToSubtract = (currentDay - wkstOffset + 7) % 7;
  return addDays(date, -daysToSubtract);
}

/**
 * Get the end of the week for a given date
 */
export function getWeekEnd(date: Date, wkst: string = 'MO'): Date {
  const weekStart = getWeekStart(date, wkst);
  return addDays(weekStart, 6);
}

/**
 * Get day of week as number (0 = Sunday, 6 = Saturday)
 */
export function getDayOfWeek(date: Date): number {
  return date.getUTCDay();
}

/**
 * Get total number of days in a year
 */
export function getDaysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}

/**
 * Get total number of weeks in a year (ISO 8601)
 */
export function getWeeksInYear(year: number): number {
  // A year has 53 weeks if Jan 1 is Thursday or if it's a leap year and Jan 1 is Wednesday
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const jan1Day = jan1.getUTCDay();

  if (jan1Day === 4 || (isLeapYear(year) && jan1Day === 3)) {
    return 53;
  }
  return 52;
}
