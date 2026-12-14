import type { Language } from '../types/tabo';
import { getDayOccasions, type DayOccasion } from './calendarOccasions';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatDigits(value: string | number, usePersian: boolean): string {
  return usePersian ? toPersianDigits(value) : String(value);
}

export function formatNumber(num: number, usePersian: boolean, maximumFractionDigits = 0): string {
  const formatted = new Intl.NumberFormat(usePersian ? 'fa-IR' : 'en-US', {
    maximumFractionDigits,
  }).format(num);
  return usePersian ? toPersianDigits(formatted) : formatted;
}

export function getGregorianDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface JalaliParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  monthName: string;
  weekdayName: string;
}

const jalaliDateOptions: Intl.DateTimeFormatOptions = {
  year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long',
};
const jalaliPartsFmt: Record<Language, Intl.DateTimeFormat> = {
  fa: new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn', jalaliDateOptions),
  en: new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', jalaliDateOptions),
};
const jalaliMonthNameFmt: Record<Language, Intl.DateTimeFormat> = {
  fa: new Intl.DateTimeFormat('fa-IR-u-ca-persian', { month: 'long' }),
  en: new Intl.DateTimeFormat('en-US-u-ca-persian', { month: 'long' }),
};

export function getJalaliParts(date: Date, lang: Language = 'fa'): JalaliParts {
  const parts = jalaliPartsFmt[lang].formatToParts(date);
  let year = 1405;
  let month = 1;
  let day = 1;
  let weekdayName = '';
  for (const p of parts) {
    if (p.type === 'year') year = parseInt(p.value, 10);
    if (p.type === 'month') month = parseInt(p.value, 10);
    if (p.type === 'day') day = parseInt(p.value, 10);
    if (p.type === 'weekday') weekdayName = p.value;
  }
  const monthName = jalaliMonthNameFmt[lang].format(date);
  return { year, month, day, monthName, weekdayName };
}

export function formatHeroDate(date: Date, calendarSystem: 'jalali' | 'gregorian', lang: Language, usePersianDigits: boolean): string {
  if (calendarSystem === 'jalali') {
    const jp = getJalaliParts(date, lang);
    const dayStr = formatDigits(jp.day, usePersianDigits);
    const yearStr = formatDigits(jp.year, usePersianDigits);
    if (lang === 'en') {
      const enWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date);
      return `${enWeekday}, ${dayStr} ${jp.monthName} ${yearStr}`;
    }
    return `${jp.weekdayName}، ${dayStr} ${jp.monthName} ${yearStr}`;
  }
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US';
  const raw = new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return usePersianDigits ? toPersianDigits(raw) : raw;
}

export function formatFullDate(
  date: Date,
  lang: Language,
  calendarSystem: 'jalali' | 'gregorian',
  usePersianDigits: boolean
): string {
  if (calendarSystem === 'jalali') {
    const jp = getJalaliParts(date, lang);
    const dayStr = formatDigits(jp.day, usePersianDigits);
    const yearStr = formatDigits(jp.year, usePersianDigits);
    return `${dayStr} ${jp.monthName} ${yearStr}`;
  }
  const locale = lang === 'fa' ? 'fa-IR' : 'en-US';
  const raw = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return usePersianDigits ? toPersianDigits(raw) : raw;
}

export interface CalendarCell {
  date: Date;
  dateKey: string;
  displayDay: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  isHoliday: boolean;
  jalaliMonth: number;
  jalaliDay: number;
  occasions: DayOccasion[];
}

export function isDateHoliday(date: Date, jp: JalaliParts, occasions?: DayOccasion[]): boolean {
  // Friday (day 5 in JS getDay()) is the weekend holiday in Iran
  if (date.getDay() === 5) return true;
  const list = occasions ?? getDayOccasions(date, jp);
  return list.some((o) => o.isHoliday);
}

export function buildCalendarGrid(
  anchorDate: Date,
  calendarSystem: 'jalali' | 'gregorian',
  lang: Language = 'fa'
): { title: string; cells: CalendarCell[] } {
  const todayKey = getGregorianDateKey(new Date());

  if (calendarSystem === 'gregorian') {
    const year = anchorDate.getFullYear();
    const month = anchorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1, 12, 0, 0);
    const startOffset = firstOfMonth.getDay(); // Sunday = 0
    const gridStart = new Date(year, month, 1 - startOffset, 12, 0, 0);

    const cells: CalendarCell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i, 12, 0, 0);
      const jp = getJalaliParts(d);
      const key = getGregorianDateKey(d);
      const occasions = getDayOccasions(d, jp);
      cells.push({
        date: d,
        dateKey: key,
        displayDay: d.getDate(),
        inCurrentMonth: d.getMonth() === month,
        isToday: key === todayKey,
        isHoliday: d.getDay() === 0 || occasions.some((o) => o.isHoliday),
        jalaliMonth: jp.month,
        jalaliDay: jp.day,
        occasions,
      });
    }
    const title = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', { month: 'long', year: 'numeric' }).format(firstOfMonth);
    return { title, cells };
  }

  // Jalali 6-row grid starting Saturday (getDay() === 6 => offset 0)
  const targetJp = getJalaliParts(anchorDate, lang);
  // Find day 1 of target Jalali month by stepping backwards from anchorDate
  const firstOfJalaliMonth = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate() - (targetJp.day - 1),
    12,
    0,
    0
  );
  // Saturday = 6 -> 0, Sunday = 0 -> 1, ..., Friday = 5 -> 6
  const startOffset = (firstOfJalaliMonth.getDay() + 1) % 7;
  const gridStart = new Date(
    firstOfJalaliMonth.getFullYear(),
    firstOfJalaliMonth.getMonth(),
    firstOfJalaliMonth.getDate() - startOffset,
    12,
    0,
    0
  );

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i, 12, 0, 0);
    const jp = getJalaliParts(d);
    const key = getGregorianDateKey(d);
    const occasions = getDayOccasions(d, jp);
    cells.push({
      date: d,
      dateKey: key,
      displayDay: jp.day,
      inCurrentMonth: jp.month === targetJp.month && jp.year === targetJp.year,
      isToday: key === todayKey,
      isHoliday: isDateHoliday(d, jp, occasions),
      jalaliMonth: jp.month,
      jalaliDay: jp.day,
      occasions,
    });
  }

  const title = `${targetJp.monthName} ${targetJp.year}`;
  return { title, cells };
}

export function stepCalendarMonth(anchorDate: Date, deltaMonths: number, calendarSystem: 'jalali' | 'gregorian'): Date {
  if (calendarSystem === 'gregorian') {
    return new Date(anchorDate.getFullYear(), anchorDate.getMonth() + deltaMonths, 15, 12, 0, 0);
  }
  const jp = getJalaliParts(anchorDate);
  let targetMonth = jp.month + deltaMonths;
  let targetYear = jp.year;
  while (targetMonth > 12) {
    targetMonth -= 12;
    targetYear += 1;
  }
  while (targetMonth < 1) {
    targetMonth += 12;
    targetYear -= 1;
  }
  // Approximate jump ~30 days per month, then converge cleanly
  let probe = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate() + deltaMonths * 30, 12, 0, 0);
  for (let guard = 0; guard < 45; guard++) {
    const pJp = getJalaliParts(probe);
    if (pJp.year === targetYear && pJp.month === targetMonth) {
      return new Date(probe.getFullYear(), probe.getMonth(), probe.getDate() - (pJp.day - 15), 12, 0, 0);
    }
    const diff = (targetYear - pJp.year) * 365 + (targetMonth - pJp.month) * 29;
    probe = new Date(probe.getFullYear(), probe.getMonth(), probe.getDate() + Math.sign(diff) * Math.max(1, Math.min(15, Math.abs(diff))), 12, 0, 0);
  }
  return probe;
}
