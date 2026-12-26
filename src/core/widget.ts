import { stepOf, targetOf, type Calc } from './calc';
import type { IconName } from './icons';
import { iconOf } from './presets';

export type WidgetRow = {
  id: string;
  name: string;
  icon: IconName;
  state: 0 | 1 | 2;
  /** Sayılı hedefte başlanmış mı. */
  started: boolean;
  /** Düğmenin yazısı: "Yap" ya da "3/8". */
  action: string;
};
export type WidgetDay = { status: string; rows: WidgetRow[]; empty: string };

/** Ana ekran listesinde görünenler: bugünün alışkanlıkları. */
export function widgetDay(c: Calc): WidgetDay {
  const d = c.today;
  const list = c.habits.filter((h) => c.listed(h, d));
  const [done, total] = c.dayStat(d);
  return {
    status: c.inBreak(d) ? 'Mola' : total ? `${done} / ${total}` : '',
    empty: c.habits.length ? 'Bugün için bir şey yok.' : 'İlk alışkanlığını eklemek için dokun.',
    rows: list.map((h) => {
      const v = c.value(h, d);
      const target = targetOf(h, d);
      const count = target ? c.countOf(h, d) : 0;
      const text = `${count}/${target}`;
      return {
        id: h.id, name: h.name, icon: iconOf(h), state: v > 1 ? 2 : v === 1 ? 1 : 0,
        started: count > 0,
        action: target ? (text.length < 7 ? text : `%${Math.floor((count / target) * 100)}`) : v === 1 ? 'Biraz' : 'Yap',
      };
    }),
  };
}
/** Düğmeye dokununca yazılacak değer; dolu bir sayılı hedefe dokunmak bir şey değiştirmez. */
export function widgetPress(c: Calc, id: string): { set: 0 | 2 } | { count: number } | null {
  const h = c.habits.find((x) => x.id === id);
  if (!h || !c.listed(h, c.today)) return null;
  const v = c.value(h, c.today);
  const target = targetOf(h, c.today);
  if (!target) return { set: v > 0 ? 0 : 2 };
  return v > 0 ? null : { count: c.countOf(h, c.today) + stepOf(target) };
}
