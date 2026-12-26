import { add, dow, monday, monthDays } from './date';
import type { Data, Day, Goal, Habit, Part } from './types';

export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
export const PART_ORDER: Part[] = ['sabah', 'gun', 'aksam'];
export type Count = [done: number, total: number];

export const pct = (k: number, n: number) => (n ? Math.round((k / n) * 100) : 0);
export const sum = (list: Count[]): Count => list.reduce<Count>((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);

/** O gün geçerli olan hedef. */
export function goalAt(h: Habit, d: Day): Goal | null {
  let r: Goal | null = null;
  if (d >= h.start) for (const g of h.hist) if (g.from <= d) r = g;
  return r;
}
/** Günlük sayı hedefi; yoksa 0. */
export const targetOf = (h: Habit, d: Day) => {
  const n = goalAt(h, d)?.n;
  return n && n > 1 ? n : 0;
};
/** Haftada kaç kez; belirli günlerle takip ediliyorsa 0. */
export const weeklyOf = (h: Habit, d: Day) => {
  const w = goalAt(h, d)?.w;
  return w && w > 0 && w < 8 ? w : 0;
};

/** Sayılı hedefte bir dokunuşun eklediği miktar: 20'ye kadar 1, büyük hedeflerde yuvarlak bir pay. */
export function stepOf(n: number): number {
  if (n <= 20) return 1;
  const e = 10 ** Math.floor(Math.log10(n / 10));
  const x = n / 10 / e;
  return Math.max(1, Math.round((x <= 1 ? 1 : x <= 2 ? 2 : x <= 5 ? 5 : 10) * e));
}

/** Bu alışkanlıkta bir dokunuş ne ekler; sayılı hedef yoksa 0. */
export const stepFor = (h: Habit, d: Day) => {
  const n = targetOf(h, d);
  return n && Math.min(h.step || stepOf(n), n);
};

type Week = { days: Set<Day>; done: number; missed: number };

/**
 * Bir kayıt anı için bütün hesaplar. Kayıt değişince yenisi kurulur;
 * haftalar ve oranlar nesnenin içinde bir kez hesaplanıp saklanır.
 */
export function createCalc(data: Data, today: Day) {
  const { plan, log } = data;
  const weeks = new Map<string, Week>();
  const rates = new Map<string, number>();

  const habits = plan.habits
    .filter((h) => !h.done)
    .map((h, i) => ({ h, i }))
    .sort((a, b) => (plan.look.sira ? 0 : PART_ORDER.indexOf(a.h.part) - PART_ORDER.indexOf(b.h.part)) || a.i - b.i)
    .map((x) => x.h);

  const inBreak = (d: Day) => plan.mola.some((m) => d >= m.from && d <= m.to);
  const value = (h: Habit, d: Day): number => {
    const v = log[d]?.[h.id];
    return typeof v === 'number' ? v : 0;
  };
  const isDone = (h: Habit, d: Day) => value(h, d) > 0;
  /** Sayılı hedefte ulaşılan sayı; sayı tutulmadan yapıldı denmişse hedefin kendisi. */
  const countOf = (h: Habit, d: Day): number => {
    const c = log[d]?.[`c_${h.id}`];
    return typeof c === 'number' ? c : isDone(h, d) ? targetOf(h, d) : 0;
  };
  /** Ekranda görünen durum: hedefe ulaşmamış sayı "biraz" sayılır. */
  const shown = (h: Habit, d: Day): number => {
    const v = value(h, d);
    return v > 0 ? v : targetOf(h, d) && countOf(h, d) > 0 ? 1 : 0;
  };

  /**
   * Haftalık hedef: haftanın ilk w yapışı sayılır. Kaçan sefer, hedefe yetişecek
   * gün kalmadığında haftanın son boş günlerine yazılır. Mola günleri hedefi oranında küçültür.
   */
  function week(h: Habit, d: Day): Week {
    const a = monday(d);
    const key = h.id + a;
    const hit = weeks.get(key);
    if (hit) return hit;
    const done: Day[] = [];
    const empty: Day[] = [];
    let share = 0;
    let cap = 0;
    for (let i = 0; i < 7; i++) {
      const x = add(a, i);
      const w = weeklyOf(h, x);
      if (!w) continue;
      const v = value(h, x);
      cap = Math.max(cap, w);
      if (v > 0) done.push(x);
      if (v === -1 || inBreak(x)) continue;
      share += w;
      if (v <= 0) empty.push(x);
    }
    const missed = Math.max(0, Math.round(share / 7) - done.length);
    const r: Week = {
      days: new Set([...done.slice(0, cap), ...empty.slice(empty.length - missed)]),
      done: done.length,
      missed,
    };
    weeks.set(key, r);
    return r;
  }

  const daysOf = (h: Habit, d: Day) => (weeklyOf(h, d) ? ALL_DAYS : (goalAt(h, d)?.days ?? []));
  /** O gün hesaba giriyor mu? */
  const planned = (h: Habit, d: Day): boolean =>
    weeklyOf(h, d)
      ? week(h, d).days.has(d)
      : isDone(h, d) || (!inBreak(d) && daysOf(h, d).includes(dow(d)) && value(h, d) !== -1);
  /** Listede görünüyor mu? Mola günlerinde ve haftalık hedefte de görünür. */
  const listed = (h: Habit, d: Day): boolean => isDone(h, d) || (daysOf(h, d).includes(dow(d)) && value(h, d) !== -1);
  /** Bugün henüz işaretlenmemişse oranı düşürmez. */
  const counted = (h: Habit, d: Day): boolean => planned(h, d) && !(d === today && !value(h, d));

  const dayStat = (d: Day): Count => {
    const l = habits.filter((h) => isDone(h, d) || planned(h, d));
    return [l.filter((h) => isDone(h, d)).length, l.length];
  };
  /** Takvim tonu: 0 hiç, 1 yarıdan az, 2 yarı ve üstü, 3 hepsi. */
  const heat = (d: Day): 0 | 1 | 2 | 3 => {
    if (d > today) return 0;
    const [k, n] = dayStat(d);
    return !k ? 0 : k === n ? 3 : k / n < 0.5 ? 1 : 2;
  };
  const dayCount = (d: Day, hs: Habit[]): Count => {
    let k = 0;
    let n = 0;
    for (const h of hs)
      if (counted(h, d)) {
        n++;
        if (isDone(h, d)) k++;
      }
    return [k, n];
  };
  const span = (from: Day, to: Day, hs: Habit[]): Count[] => {
    const o: Count[] = [];
    for (let d = from; d <= to; d = add(d, 1)) o.push(dayCount(d, hs));
    return o;
  };
  const inMonth = (h: Habit, month: string): Count =>
    sum(monthDays(month).filter((d) => d <= today).map((d) => dayCount(d, [h])));
  /** Son 30 günün oranı; satırdaki halka ve Analiz aynı sayıyı gösterir. */
  const rate = (h: Habit): number => {
    let r = rates.get(h.id);
    if (r === undefined) {
      const a = add(today, -29);
      r = pct(...sum(span(a < h.start ? h.start : a, today, [h])));
      rates.set(h.id, r);
    }
    return r;
  };
  const noteOf = (d: Day): string => {
    const t = log[d]?.n_;
    return typeof t === 'string' ? t : '';
  };
  const firstDay = (hs: Habit[]): Day => hs.reduce((a, h) => (h.start < a ? h.start : a), today);

  return {
    data, today, habits, inBreak, value, isDone, countOf, shown, week, planned, listed, counted,
    dayStat, heat, span, inMonth, rate, noteOf, firstDay,
  };
}
export type Calc = ReturnType<typeof createCalc>;
