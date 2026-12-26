import { targetOf, weeklyOf, ALL_DAYS, goalAt } from './calc';
import { add } from './date';
import { readMe } from './backup';
import { uid } from './presets';
import type { Data, Day, DayLog, Goal, Habit, Look, Me, Part, Plan } from './types';

/* Kayıt hiç yerinde değişmez; her işlem yeni bir kayıt döndürür. */

const withDay = (data: Data, d: Day, patch: DayLog): Data => ({
  ...data,
  log: { ...data.log, [d]: { ...data.log[d], ...patch } },
});
export const withPlan = (data: Data, patch: Partial<Plan>): Data => ({ ...data, plan: { ...data.plan, ...patch } });
/** Kişinin bilgileri; boş bırakılan alan hiç yazılmaz. */
export const setMe = (data: Data, me: Me): Data => withPlan(data, { me: readMe(me) });
export const setLook = (data: Data, patch: Partial<Look>): Data =>
  withPlan(data, { look: { ...data.plan.look, ...patch } });

/**
 * Bugün işaretlenince saati de yazılır. Sonradan işaretlenen günlere saat yazılmaz,
 * çünkü o saat alışkanlığın yapıldığı saat değildir.
 */
export function mark(data: Data, h: Habit, d: Day, v: 0 | 1 | 2, today: Day, now = new Date(), extra: DayLog = {}): Data {
  const old = data.log[d];
  const key = `t_${h.id}`;
  const was = old?.[h.id];
  const patch: DayLog = { [h.id]: v, ...extra };
  if (v < 1) {
    if (old?.[key] != null) patch[key] = null;
  } else if (d === today && !(typeof was === 'number' && was > 0)) patch[key] = now.getHours() * 60 + now.getMinutes();
  return withDay(data, d, patch);
}

export const MAX_COUNT = 99999;
export function setCount(data: Data, h: Habit, d: Day, count: number, today: Day, now = new Date()): Data {
  const c = Math.max(0, Math.min(MAX_COUNT, Math.round(count) || 0));
  return mark(data, h, d, c >= targetOf(h, d) ? 2 : 0, today, now, { [`c_${h.id}`]: c });
}

export const setNote = (data: Data, d: Day, text: string): Data =>
  withDay(data, d, { n_: text.replace(/\s+/g, ' ').trim().slice(0, 200) });

export type Draft = {
  id?: string;
  name: string;
  cue: string;
  why: string;
  part: Part;
  icon: string;
  days: number[];
  /** 0: belirli günler. */
  w: number;
  /** 0: günde bir kez. */
  n: number;
  u: string;
  /** Dokunuşun ekleyeceği miktar; 0: hedefe göre. */
  step: number;
  rem?: number;
};
export const emptyDraft = (): Draft => ({ name: '', cue: '', why: '', part: 'sabah', icon: '', days: [...ALL_DAYS], w: 0, n: 0, u: '', step: 0 });
export const draftOf = (h: Habit, today: Day): Draft => ({
  id: h.id, name: h.name, cue: h.cue, why: h.why ?? '', part: h.part, icon: h.icon ?? '', step: h.step ?? 0,
  days: weeklyOf(h, today) ? [...ALL_DAYS] : [...(goalAt(h, today)?.days ?? ALL_DAYS)],
  w: weeklyOf(h, today), n: targetOf(h, today), u: goalAt(h, today)?.u ?? '', rem: h.rem,
});
export function draftError(q: Draft): string {
  if (!q.name.trim()) return 'Önce ne yapacağını yaz';
  if (!q.w && !q.days.length) return 'En az bir gün seç';
  if (q.n && !(q.n > 1)) return 'Günlük hedef en az 2 olsun';
  return '';
}
const signature = (g: Goal | null) =>
  [g?.w ?? 0, g?.n ?? 0, g?.n ? g.u ?? '' : '', g?.w ? '' : g?.days.join()].join('|');

/** Yeni hedef bugünden başlar; önceki günler eski hedefiyle hesaplanmaya devam eder. */
export function saveDraft(data: Data, q: Draft, today: Day, now = new Date()): Data {
  const goal: Goal = {
    from: today,
    days: q.w ? [...ALL_DAYS] : [...q.days].sort((a, b) => a - b),
    ...(q.w ? { w: q.w } : {}),
    ...(q.n ? { n: q.n, u: q.u.trim() } : {}),
  };
  const why = q.why.trim();
  const fields = {
    name: q.name.trim(), cue: q.cue.trim(), part: q.part, icon: q.icon, rem: q.rem,
    why: why || undefined, step: q.n && q.step ? Math.min(q.step, q.n) : undefined,
  };
  if (!q.id)
    return withPlan(data, { habits: [...data.plan.habits, { id: uid(), ...fields, start: today, hist: [goal] }] });
  const old = data.plan.habits.find((h) => h.id === q.id);
  if (!old) return data;
  const changed = signature(goalAt(old, today)) !== signature(goal);
  const next: Habit = {
    ...old, ...fields,
    hist: changed ? [...old.hist.filter((x) => x.from < today), goal] : old.hist,
  };
  let out = withPlan(data, { habits: data.plan.habits.map((h) => (h === old ? next : h)) });
  /* Bugün sayılmış bir miktar varsa yeni hedefe göre yeniden değerlendirilir. */
  const c = data.log[today]?.[`c_${old.id}`];
  if (changed && q.n && typeof c === 'number') {
    const v = c >= q.n ? 2 : 0;
    if (v !== (data.log[today]?.[old.id] ?? 0)) out = mark(out, next, today, v, today, now);
  }
  return out;
}
export const removeHabit = (data: Data, id: string): Data =>
  withPlan(data, { habits: data.plan.habits.filter((h) => h.id !== id) });

export function moveHabit(data: Data, order: Habit[], id: string, by: -1 | 1): Data {
  const i = order.findIndex((h) => h.id === id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= order.length) return data;
  const l = [...order];
  [l[i], l[j]] = [l[j]!, l[i]!];
  return setLook(withPlan(data, { habits: [...l, ...data.plan.habits.filter((h) => h.done)] }), { sira: 1 });
}

export const addBreak = (data: Data, from: Day, to: Day): Data =>
  withPlan(data, { mola: [...data.plan.mola, { from, to }] });
export const removeBreak = (data: Data, index: number): Data =>
  withPlan(data, { mola: data.plan.mola.filter((_, i) => i !== index) });
/** Molayı bugün bitirir: bugün artık mola değildir. */
export const endBreak = (data: Data, today: Day): Data =>
  withPlan(data, {
    mola: data.plan.mola
      .map((m) => (today >= m.from && today <= m.to ? { from: m.from, to: add(today, -1) } : m))
      .filter((m) => m.to >= m.from),
  });

/** Bir işlemi geri alır: verilen alışkanlığın o günkü kaydı eski haline döner. */
export function restoreDay(data: Data, from: Data, id: string, d: Day): Data {
  const old = from.log[d];
  return withDay(data, d, { [id]: old?.[id] ?? 0, [`c_${id}`]: old?.[`c_${id}`] ?? null, [`t_${id}`]: old?.[`t_${id}`] ?? null });
}
