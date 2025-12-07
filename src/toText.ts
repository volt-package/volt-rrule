/**
 * Convert RRuleOptions to human-readable text
 */

import type { RRuleOptions, Frequency, Weekday } from './types';

interface ToTextOptions {
  language?: 'en' | 'ko';
}

const WEEKDAY_NAMES: { [key in Weekday]: { en: string; ko: string } } = {
  MO: { en: 'Monday', ko: '월요일' },
  TU: { en: 'Tuesday', ko: '화요일' },
  WE: { en: 'Wednesday', ko: '수요일' },
  TH: { en: 'Thursday', ko: '목요일' },
  FR: { en: 'Friday', ko: '금요일' },
  SA: { en: 'Saturday', ko: '토요일' },
  SU: { en: 'Sunday', ko: '일요일' },
};

const MONTH_NAMES: { [key: number]: { en: string; ko: string } } = {
  1: { en: 'January', ko: '1월' },
  2: { en: 'February', ko: '2월' },
  3: { en: 'March', ko: '3월' },
  4: { en: 'April', ko: '4월' },
  5: { en: 'May', ko: '5월' },
  6: { en: 'June', ko: '6월' },
  7: { en: 'July', ko: '7월' },
  8: { en: 'August', ko: '8월' },
  9: { en: 'September', ko: '9월' },
  10: { en: 'October', ko: '10월' },
  11: { en: 'November', ko: '11월' },
  12: { en: 'December', ko: '12월' },
};

export function toText(options: RRuleOptions, config: ToTextOptions = {}): string {
  const lang = config.language || 'en';

  if (lang === 'ko') {
    return toTextKo(options);
  }
  return toTextEn(options);
}

function toTextEn(options: RRuleOptions): string {
  const parts: string[] = [];

  // Frequency and interval
  const interval = options.interval || 1;

  if (interval === 1) {
    switch (options.freq) {
      case 'YEARLY':
        parts.push('every year');
        break;
      case 'MONTHLY':
        parts.push('every month');
        break;
      case 'WEEKLY':
        parts.push('every week');
        break;
      case 'DAILY':
        parts.push('every day');
        break;
      case 'HOURLY':
        parts.push('every hour');
        break;
      case 'MINUTELY':
        parts.push('every minute');
        break;
      case 'SECONDLY':
        parts.push('every second');
        break;
    }
  } else {
    const freqUnit = getFrequencyUnit(options.freq, interval);
    parts.push(`every ${interval} ${freqUnit}`);
  }

  // BYMONTH
  if (options.byMonth && options.byMonth.length > 0) {
    const months = options.byMonth.map((m) => MONTH_NAMES[m].en).join(', ');
    parts.push(`in ${months}`);
  }

  // BYDAY
  if (options.byDay && options.byDay.length > 0) {
    const days = options.byDay.map((d) => WEEKDAY_NAMES[d].en).join(', ');

    // Check if BYSETPOS is present (e.g., "last Monday")
    if (options.bySetPos && options.bySetPos.length === 1) {
      const pos = options.bySetPos[0];
      const ordinal = getOrdinal(pos);
      parts.push(`on the ${ordinal} ${days}`);
    } else {
      parts.push(`on ${days}`);
    }
  }

  // BYMONTHDAY
  if (options.byMonthDay && options.byMonthDay.length > 0) {
    const days = options.byMonthDay.map((d) => getOrdinal(d)).join(', ');
    parts.push(`on the ${days}`);
  }

  // BYHOUR
  if (options.byHour && options.byHour.length > 0) {
    const hours = options.byHour.map((h) => `${h}:00`).join(', ');
    parts.push(`at ${hours}`);
  }

  // BYYEARDAY
  if (options.byYearDay && options.byYearDay.length > 0) {
    const days = options.byYearDay.join(', ');
    parts.push(`on day ${days} of the year`);
  }

  // BYWEEKNO
  if (options.byWeekNo && options.byWeekNo.length > 0) {
    const weeks = options.byWeekNo.join(', ');
    parts.push(`in week ${weeks}`);
  }

  // COUNT or UNTIL
  if (options.count) {
    parts.push(`for ${options.count} times`);
  } else if (options.until) {
    const dateStr = options.until.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    parts.push(`until ${dateStr}`);
  }

  return parts.join(' ');
}

function toTextKo(options: RRuleOptions): string {
  const parts: string[] = [];

  // Frequency and interval
  const interval = options.interval || 1;

  if (interval === 1) {
    switch (options.freq) {
      case 'YEARLY':
        parts.push('매년');
        break;
      case 'MONTHLY':
        parts.push('매월');
        break;
      case 'WEEKLY':
        parts.push('매주');
        break;
      case 'DAILY':
        parts.push('매일');
        break;
      case 'HOURLY':
        parts.push('매시간');
        break;
      case 'MINUTELY':
        parts.push('매분');
        break;
      case 'SECONDLY':
        parts.push('매초');
        break;
    }
  } else {
    const freqUnit = getFrequencyUnitKo(options.freq);
    parts.push(`${interval}${freqUnit}마다`);
  }

  // BYMONTH
  if (options.byMonth && options.byMonth.length > 0) {
    const months = options.byMonth.map((m) => MONTH_NAMES[m].ko).join(', ');
    parts.push(`${months}에`);
  }

  // BYDAY
  if (options.byDay && options.byDay.length > 0) {
    const days = options.byDay.map((d) => WEEKDAY_NAMES[d].ko).join(', ');

    // Check if BYSETPOS is present
    if (options.bySetPos && options.bySetPos.length === 1) {
      const pos = options.bySetPos[0];
      const ordinal = getOrdinalKo(pos);
      parts.push(`${ordinal} ${days}에`);
    } else {
      parts.push(`${days}에`);
    }
  }

  // BYMONTHDAY
  if (options.byMonthDay && options.byMonthDay.length > 0) {
    const days = options.byMonthDay.join(', ');
    parts.push(`${days}일에`);
  }

  // BYHOUR
  if (options.byHour && options.byHour.length > 0) {
    const hours = options.byHour.join(', ');
    parts.push(`${hours}시에`);
  }

  // BYYEARDAY
  if (options.byYearDay && options.byYearDay.length > 0) {
    const days = options.byYearDay.join(', ');
    parts.push(`연중 ${days}일째에`);
  }

  // BYWEEKNO
  if (options.byWeekNo && options.byWeekNo.length > 0) {
    const weeks = options.byWeekNo.join(', ');
    parts.push(`${weeks}주차에`);
  }

  // COUNT or UNTIL
  if (options.count) {
    parts.push(`${options.count}회`);
  } else if (options.until) {
    const dateStr = options.until.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    parts.push(`${dateStr}까지`);
  }

  return parts.join(' ');
}

function getFrequencyUnit(freq: Frequency, count: number): string {
  const plural = count !== 1 ? 's' : '';
  switch (freq) {
    case 'YEARLY':
      return `year${plural}`;
    case 'MONTHLY':
      return `month${plural}`;
    case 'WEEKLY':
      return `week${plural}`;
    case 'DAILY':
      return `day${plural}`;
    case 'HOURLY':
      return `hour${plural}`;
    case 'MINUTELY':
      return `minute${plural}`;
    case 'SECONDLY':
      return `second${plural}`;
  }
}

function getFrequencyUnitKo(freq: Frequency): string {
  switch (freq) {
    case 'YEARLY':
      return '년';
    case 'MONTHLY':
      return '개월';
    case 'WEEKLY':
      return '주';
    case 'DAILY':
      return '일';
    case 'HOURLY':
      return '시간';
    case 'MINUTELY':
      return '분';
    case 'SECONDLY':
      return '초';
  }
}

function getOrdinal(n: number): string {
  if (n === -1) return 'last';
  if (n === -2) return 'second to last';
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  if (n > 0) return `${n}th`;
  return `${n}`;
}

function getOrdinalKo(n: number): string {
  if (n === -1) return '마지막';
  if (n === -2) return '마지막에서 두 번째';
  if (n === 1) return '첫 번째';
  if (n === 2) return '두 번째';
  if (n === 3) return '세 번째';
  if (n > 0) return `${n}번째`;
  return `${n}`;
}
