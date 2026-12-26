import { goalAt, weeklyOf, type Calc } from './calc';
import { monday } from './date';
import type { Day, Goal, Habit, Part, Plan } from './types';

export const PART_NAME: Record<Part, string> = { sabah: 'Sabah', gun: 'Gün içinde', aksam: 'Akşam' };

/** Türkçe küçük harf; motorun dil desteğine bağlı kalmaz. */
export const lower = (s: string) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();

export const upper = (s: string) => s.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();

/** Vaktin adı: kişi kendi adını verdiyse o. */
export const partName = (p: Pick<Plan, 'me'>, part: Part) => p.me?.vakit?.[part]?.ad || PART_NAME[part];
/** Hatırlatma ilk açıldığında gelen saat. */
const USUAL: Record<Part, number> = { sabah: 8 * 60, gun: 12 * 60 + 30, aksam: 21 * 60 };
export const partTime = (p: Pick<Plan, 'me'>, part: Part) => p.me?.vakit?.[part]?.saat ?? USUAL[part];

export const greeting = (hour: number) =>
  hour < 5 || hour > 21 ? 'İyi geceler' : hour < 11 ? 'Günaydın' : hour < 18 ? 'İyi günler' : 'İyi akşamlar';

export const goalText = (g: Pick<Goal, 'n' | 'u' | 'w'> | null | undefined) =>
  [g?.n && g.n > 1 ? `Günde ${decimal(g.n, 0)} ${g.u || 'kez'}` : '', g?.w ? `Haftada ${g.w} kez` : ''].filter(Boolean).join(', ');

/** Satırın ikinci satırı: haftalık ilerleme, neyin ardından, hedef ya da günün vakti. */
export const rowText = (c: Calc, h: Habit, d: Day) => {
  const w = weeklyOf(h, d);
  return w
    ? `${monday(d) === monday(c.today) ? 'Bu hafta' : 'O hafta'} ${c.week(h, d).done}\u00a0/\u00a0${w}`
    : h.cue || goalText(goalAt(h, d)) || partName(c.data.plan, h.part);
};
/** Sayıyı Türkçe yazar: 1.538,2 */
export function decimal(x: number, digits: number): string {
  const [whole = '0', part] = String(Math.round(x * 10 ** digits) / 10 ** digits).split('.');
  return whole.replace(/\B(?=(\d{3})+$)/g, '.') + (part ? `,${part}` : '');
}
