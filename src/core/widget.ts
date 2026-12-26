import { stepFor, targetOf, type Calc } from './calc';
import { add, DAYS_SHORT, dayOfMonth, dow, fmtMonth, monday, monthDays, monthOf } from './date';
import type { IconKey } from './icons';
import { iconOf } from './presets';
import { streaks, week7 } from './stats';
import type { Day, Habit } from './types';

/* Ana ekran widget'larının verisi. Çizimleri `src/widget` içinde. */

export type WidgetRow = {
  id: string;
  name: string;
  icon: IconKey;
  state: 0 | 1 | 2;
  /** Sayılı hedefte başlanmış mı. */
  started: boolean;
  /** Düğmenin yazısı: "Yap" ya da "3/8". */
  action: string;
  /** Bugün ne kadarı oldu, 0 ile 1 arası. */
  part: number;
};
export type WidgetDay = { status: string; rows: WidgetRow[]; empty: string };

const emptyText = (c: Calc) => (c.habits.length ? 'Bugün için bir şey yok.' : 'İlk alışkanlığını eklemek için dokun.');

function rowOf(c: Calc, h: Habit): WidgetRow {
  const d = c.today;
  const v = c.value(h, d);
  const target = targetOf(h, d);
  const count = target ? c.countOf(h, d) : 0;
  const text = `${count}/${target}`;
  return {
    id: h.id, name: h.name, icon: iconOf(h), state: v > 1 ? 2 : v === 1 ? 1 : 0,
    started: count > 0,
    action: target ? (text.length < 7 ? text : `%${Math.floor((count / target) * 100)}`) : v === 1 ? 'Biraz' : 'Yap',
    part: v > 1 ? 1 : v === 1 ? 0.5 : target ? Math.min(1, count / target) : 0,
  };
}

/** Bugün listesi: bugünün alışkanlıkları. */
export function widgetDay(c: Calc): WidgetDay {
  const d = c.today;
  const [done, total] = c.dayStat(d);
  return {
    status: c.inBreak(d) ? 'Mola' : total ? `${done} / ${total}` : '',
    empty: emptyText(c),
    rows: c.habits.filter((h) => c.listed(h, d)).map((h) => rowOf(c, h)),
  };
}
/** Düğmeye dokununca yazılacak değer; dolu bir sayılı hedefe dokunmak bir şey değiştirmez. */
export function widgetPress(c: Calc, id: string): { set: 0 | 2 } | { count: number } | null {
  const h = c.habits.find((x) => x.id === id);
  if (!h || !c.listed(h, c.today)) return null;
  const v = c.value(h, c.today);
  if (!targetOf(h, c.today)) return { set: v > 0 ? 0 : 2 };
  return v > 0 ? null : { count: c.countOf(h, c.today) + stepFor(h, c.today) };
}

/** Günün halkası: planın ne kadarı oldu. */
export function widgetRing(c: Calc) {
  const [done, total] = c.dayStat(c.today);
  const pause = c.inBreak(c.today);
  return {
    part: total ? done / total : 0,
    big: total ? `${done}/${total}` : pause ? 'Mola' : '-',
    small: pause ? (total ? 'molada' : '') : !total ? 'plan yok' : done === total ? 'hepsi tamam' : 'bugün',
    label: pause ? 'Moladasın' : total ? `Bugün ${total} planın ${done} tanesi yapıldı` : emptyText(c),
  };
}

/** Tek alışkanlık. Seçilen silindiyse null. */
export function widgetOne(c: Calc, id: string) {
  const h = c.habits.find((x) => x.id === id);
  if (!h) return null;
  const [streak] = streaks(c, h);
  const listed = c.listed(h, c.today);
  return {
    ...rowOf(c, h),
    listed,
    sub: !listed ? 'Bugün yok' : streak > 1 ? `Seri ${streak}` : '',
  };
}

/** Son yedi günün tablosu; hücreler Analiz'deki tabloyla aynı anlamda. */
export function widgetWeek(c: Calc) {
  const { days, rows } = week7(c, c.habits);
  return {
    days: days.map((d) => DAYS_SHORT[dow(d)]!),
    empty: emptyText(c),
    rows: rows.map((r) => ({ id: r.habit.id, name: r.habit.name, icon: iconOf(r.habit), label: r.label, cells: r.cells })),
  };
}

/** Takvim hücresi: -1 boş ya da gelecek, 0 hiç, 1 az, 2 çok, 3 hepsi. */
export type Tone = -1 | 0 | 1 | 2 | 3;
export type MonthCell = { n: number; tone: Tone; today: boolean } | null;

const toneOf = (c: Calc, h: Habit | null, d: Day): Tone => {
  if (d > c.today) return -1;
  if (!h) return c.heat(d) || (c.dayStat(d)[1] ? 0 : -1);
  const v = c.shown(h, d);
  return v === 2 ? 3 : v === 1 ? 2 : c.planned(h, d) ? 0 : -1;
};

/** Bu ayın takvimi: seçilen alışkanlık ya da `id` boşsa hepsi. */
export function widgetMonth(c: Calc, id: string) {
  const h = id ? c.habits.find((x) => x.id === id) : null;
  if (h === undefined) return null;
  const days = monthDays(monthOf(c.today));
  const cells: MonthCell[] = [
    ...Array<null>(dow(days[0]!)).fill(null),
    ...days.map((d) => ({ n: dayOfMonth(d), tone: toneOf(c, h, d), today: d === c.today })),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const done = h ? c.inMonth(h, monthOf(c.today)) : null;
  return {
    title: fmtMonth(monthOf(c.today)), name: h ? h.name : 'Tüm alışkanlıklar', id: h?.id ?? '', weeks,
    sub: done && done[1] ? `${done[0]} / ${done[1]}` : '',
  };
}

/** Bir alışkanlığın son haftaları; her sütun bir hafta. */
export function widgetGrid(c: Calc, id: string, weeks: number) {
  const h = c.habits.find((x) => x.id === id);
  if (!h) return null;
  const from = add(monday(c.today), -7 * (weeks - 1));
  return {
    id: h.id, name: h.name, icon: iconOf(h), sub: `Son 30 gün %${c.rate(h)}`,
    columns: Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, i) => {
        const d = add(from, w * 7 + i);
        return { tone: toneOf(c, h, d), today: d === c.today };
      })),
  };
}
