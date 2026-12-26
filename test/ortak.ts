import { createCalc } from '../src/core/calc';
import { emptyPlan } from '../src/core/presets';
import type { Data, Goal, Habit, Log, Plan } from '../src/core/types';
import type { Store } from '../src/core/save';

/* Perşembe */
export const BUGUN = '2026-03-12';
export const HER_GUN = [0, 1, 2, 3, 4, 5, 6];
export const alis = (id: string, hedef: Partial<Goal> = {}, geri: Partial<Habit> = {}): Habit => ({
  id, name: id, cue: '', part: 'gun', start: '2026-01-01',
  hist: [{ from: '2026-01-01', days: HER_GUN, ...hedef }], ...geri,
});
export const veri = (habits: Habit[], log: Log = {}, plan: Partial<Plan> = {}): Data => ({ plan: { ...emptyPlan(), habits, ...plan }, log });
export const hesap = (habits: Habit[], log: Log = {}, plan: Partial<Plan> = {}) => createCalc(veri(habits, log, plan), BUGUN);
export const depo = (ilk: Record<string, string> = {}) => {
  const m = new Map(Object.entries(ilk));
  const yazilan: string[] = [];
  const store: Store = {
    get: (k) => m.get(k) ?? null,
    set: (k, v) => { m.set(k, v); yazilan.push(k); },
    remove: (k) => void m.delete(k),
    keys: () => [...m.keys()],
  };
  return { store, m, yazilan };
};
