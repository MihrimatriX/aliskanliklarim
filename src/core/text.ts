import { goalAt, weeklyOf, type Calc } from './calc';
import { monday } from './date';
import type { Day, Goal, Habit, Part } from './types';

export const PART_NAME: Record<Part, string> = { sabah: 'Sabah', gun: 'Gün içinde', aksam: 'Akşam' };

/** Türkçe küçük harf; motorun dil desteğine bağlı kalmaz. */
export const lower = (s: string) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();

export const goalText = (g: Pick<Goal, 'n' | 'u' | 'w'> | null | undefined) =>
  [g?.n && g.n > 1 ? `Günde ${g.n} ${g.u || 'kez'}` : '', g?.w ? `Haftada ${g.w} kez` : ''].filter(Boolean).join(', ');

/** Satırın ikinci satırı: haftalık ilerleme, neyin ardından, hedef ya da günün vakti. */
export const rowText = (c: Calc, h: Habit, d: Day) => {
  const w = weeklyOf(h, d);
  return w
    ? `${monday(d) === monday(c.today) ? 'Bu hafta' : 'O hafta'} ${c.week(h, d).done} / ${w}`
    : h.cue || goalText(goalAt(h, d)) || PART_NAME[h.part];
};
/** Sayıyı Türkçe yazar: 1.538,2 */
export function decimal(x: number, digits: number): string {
  const [whole = '0', part] = String(Math.round(x * 10 ** digits) / 10 ** digits).split('.');
  return whole.replace(/\B(?=(\d{3})+$)/g, '.') + (part ? `,${part}` : '');
}
