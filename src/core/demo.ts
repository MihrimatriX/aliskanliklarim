import { add, dow } from './date';
import { emptyPlan, fromPreset, PRESETS } from './presets';
import type { Data, Day, DayLog } from './types';

/** "Örnek grafikleri gör" için 420 günlük, her açılışta aynı olan uydurma kayıt. */
export function demoData(today: Day): Data {
  const plan = emptyPlan();
  const log: Record<Day, DayLog> = {};
  const seeded = (seed: number, mul: number) => () => (seed = (seed * mul) % 2147483647) / 2147483647;
  const rnd = seeded(11, 16807);
  const minute = seeded(7, 48271);
  const byDay = [0.05, 0.1, 0.04, 0.02, -0.16, -0.06, 0.02];
  const byHabit = [0.12, 0.02, -0.04, -0.12, 0.04];
  const center = [1230, 495, 765, 1335, 1400];
  const spread = [60, 30, 55, 45, 40];
  plan.habits = [0, 1, 3, 7, 8].map((i, n) => fromPreset(PRESETS[i]!, add(today, -420), `s${n}`));
  for (let n = 420; n > 0; n--) {
    const d = add(today, -n);
    const mood = rnd() < 0.3 ? 1 : 0.56 + 0.2 * (1 - n / 420) + 0.05 * Math.sin(n / 17) + byDay[dow(d)]!;
    const l: DayLog = (log[d] = {});
    plan.habits.forEach((h, i) => {
      const q = rnd();
      if (i === 2 ? q < 0.5 * mood : mood === 1 || q < mood + byHabit[i]!) {
        l[h.id] = i > 0 && q > 0.93 * mood && mood < 1 ? 1 : 2;
        l[`t_${h.id}`] = Math.round(center[i]! + (minute() + minute() - 1) * spread[i]! + 1440) % 1440;
      }
    });
    l.c_s0 = l.s0 ? 8 + (minute() > 0.8 ? 1 : 0) : 2 + Math.floor(minute() * 6);
  }
  plan.mola = [{ from: add(today, -47), to: add(today, -43) }];
  for (let n = 43; n < 48; n++) delete log[add(today, -n)];
  log[today] = { c_s0: 5, s1: 2, t_s1: 492 };
  return { plan, log };
}
