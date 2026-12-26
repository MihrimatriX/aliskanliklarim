import { targetOf, weeklyOf, type Calc } from './calc';
import { add } from './date';
import type { Day } from './types';

export type Reminder = { at: Date; title: string; body: string };

/** Önümüzdeki kaç gün için hatırlatma kurulur. Uygulama her açıldığında ve her işarette yenilenir. */
const HORIZON = 30;

/** Günün bittiği saatten önceki saatler (örneğin 00.30) takvimde ertesi güne düşer. */
function moment(d: Day, minute: number, dayEnd: number): Date {
  const day = minute < dayEnd * 60 ? add(d, 1) : d;
  return new Date(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10), Math.floor(minute / 60), minute % 60);
}

/**
 * Kurulacak bildirimler. Yapılmış, planda olmayan, molaya denk gelen ya da haftalık
 * hedefi dolmuş günler için hatırlatma kurulmaz. Aynı dakikadakiler tek bildirimde birleşir.
 */
export function planReminders(c: Calc, now = new Date(), limit = 60): Reminder[] {
  const groups = new Map<number, { line: string; why?: string }[]>();
  for (let i = 0; i < HORIZON; i++) {
    const d = add(c.today, i);
    if (c.inBreak(d)) continue;
    for (const h of c.habits) {
      if (h.rem === undefined || c.isDone(h, d) || !c.listed(h, d)) continue;
      const weekly = weeklyOf(h, d);
      if (weekly && c.week(h, d).done >= weekly) continue;
      const at = moment(d, h.rem, c.data.plan.dayEnd).getTime();
      if (at <= now.getTime()) continue;
      const target = targetOf(h, d);
      const count = target ? c.countOf(h, d) : 0;
      const line = count > 0 ? `${h.name} (${count} / ${target})` : h.name;
      groups.set(at, [...(groups.get(at) ?? []), { line, why: h.why }]);
    }
  }
  return [...groups]
    .sort((a, b) => a[0] - b[0])
    .slice(0, limit)
    .map(([at, list]) => ({
      at: new Date(at),
      title: list.length === 1 ? list[0]!.line : 'Alışkanlıkların',
      body: list.length === 1 ? list[0]!.why || 'Yapınca işaretlemeyi unutma.' : list.map((x) => x.line).join(', '),
    }));
}
