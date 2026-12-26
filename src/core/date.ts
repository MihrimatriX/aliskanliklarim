import type { Day } from './types';

/**
 * Günler metin olarak saklanır, hesaplar gün numarasıyla yapılır.
 * Numara UTC üzerinden bulunduğu için yaz saati geçişleri sonucu etkilemez.
 */
const DAY_MS = 86_400_000;
const toNum = new Map<Day, number>();
const toDay = new Map<number, Day>();

const pad = (n: number) => String(n).padStart(2, '0');

export function num(day: Day): number {
  let n = toNum.get(day);
  if (n === undefined) {
    n = Math.round(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10)) / DAY_MS);
    toNum.set(day, n);
  }
  return n;
}

export function fromNum(n: number): Day {
  let day = toDay.get(n);
  if (day === undefined) {
    const d = new Date(n * DAY_MS);
    day = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
    toDay.set(n, day);
  }
  return day;
}

export const add = (day: Day, n: number): Day => fromNum(num(day) + n);
/** 0 = Pazartesi. 1 Ocak 1970 Perşembeydi. */
export const dow = (day: Day): number => (((num(day) + 3) % 7) + 7) % 7;
export const monday = (day: Day): Day => add(day, -dow(day));
export const diff = (a: Day, b: Day): number => num(a) - num(b);
export const monthOf = (day: Day): string => day.slice(0, 7);
export const dayOfMonth = (day: Day): number => +day.slice(8, 10);

export function isDay(x: unknown): x is Day {
  return typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && fromNum(num(x)) === x;
}

/** Cihazın yerel saatine göre gün. */
export const localDay = (d: Date): Day => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Gün gece `dayEnd` saatinde biter: 03.00'e kadar önceki gün sayılır. */
export function appToday(dayEnd: number, now = new Date()): Day {
  const day = localDay(now);
  return now.getHours() < dayEnd ? add(day, -1) : day;
}

export function monthDays(month: string): Day[] {
  const out: Day[] = [];
  for (let d = `${month}-01`; monthOf(d) === month; d = add(d, 1)) out.push(d);
  return out;
}
export const shiftMonth = (month: string, n: -1 | 1): string => monthOf(add(`${month}-01`, n < 0 ? -1 : 31));

export const DAYS_SHORT = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
export const DAYS_LONG = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const mon = (day: string) => +day.slice(5, 7) - 1;
export const fmtDay = (d: Day) => `${dayOfMonth(d)} ${MONTHS[mon(d)]}`;
/** Bu yıl değilse yılıyla birlikte. */
export const fmtDayOf = (d: Day, today: Day) => (d.slice(0, 4) === today.slice(0, 4) ? fmtDay(d) : `${fmtDay(d)} ${d.slice(0, 4)}`);
export const fmtDayShort = (d: Day) => `${dayOfMonth(d)} ${MONTHS[mon(d)]!.slice(0, 3)}`;
export const fmtFull = (d: Day) => `${fmtDay(d)} ${DAYS_LONG[dow(d)]}`;
export const fmtMonth = (month: string) => `${MONTHS[mon(month)]} ${month.slice(0, 4)}`;
export const fmtMonthShort = (month: string) => MONTHS[mon(month)]!.slice(0, 3);
/** Dakikayı 07.05 biçiminde yazar. */
export const fmtTime = (min: number) => `${pad(Math.floor(min / 60) % 24)}.${pad(min % 60)}`;
