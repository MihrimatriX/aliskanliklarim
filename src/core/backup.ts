import { isDay } from './date';
import { CARD_NAMES, COLOR_NAMES, defaultLook, emptyPlan, isPart, MODE_NAMES } from './presets';
import { PART_ORDER } from './calc';
import type { Break, CardName, Data, DayLog, Goal, Habit, Log, Look, Me, Plan } from './types';

type Raw = Record<string, unknown>;
const isObj = (x: unknown): x is Raw => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '');
const int = (x: unknown, min: number, max: number) =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : undefined;
const has = <K extends string>(o: Record<K, unknown>, k: unknown): k is K =>
  typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

/** Kendi adıyla saklanamayacak kimlikleri eler (gün kaydının özel alanlarıyla çakışanlar). */
const goodId = (x: unknown): x is string =>
  typeof x === 'string' && /^[A-Za-z0-9-]{1,40}$/.test(x);

export function readLook(x: unknown): Look {
  const d = defaultLook();
  if (!isObj(x)) return d;
  return {
    renk: has(COLOR_NAMES, x.renk) ? x.renk : d.renk,
    mod: has(MODE_NAMES, x.mod) ? x.mod : d.mod,
    tik: x.tik === 0 ? 0 : 1,
    sira: x.sira ? 1 : 0,
    bolum: x.bolum ? 1 : 0,
    gizli: Array.isArray(x.gizli) ? x.gizli.filter((k): k is CardName => has(CARD_NAMES, k)) : [],
  };
}
export function readMe(x: unknown): Me | undefined {
  if (!isObj(x)) return undefined;
  const ad = str(x.ad, 24).trim();
  const soz = str(x.soz, 80).trim();
  const vakit: NonNullable<Me['vakit']> = {};
  for (const k of PART_ORDER) {
    const v = isObj(x.vakit) ? x.vakit[k] : undefined;
    if (!isObj(v)) continue;
    const name = str(v.ad, 14).trim();
    const saat = int(v.saat, 0, 1439);
    if (name || saat !== undefined) vakit[k] = { ...(name ? { ad: name } : {}), ...(saat !== undefined ? { saat } : {}) };
  }
  const me: Me = { ...(ad ? { ad } : {}), ...(soz ? { soz } : {}), ...(Object.keys(vakit).length ? { vakit } : {}) };
  return Object.keys(me).length ? me : undefined;
}
function readGoal(x: unknown): Goal | null {
  if (!isObj(x) || !isDay(x.from) || !Array.isArray(x.days)) return null;
  const w = int(x.w, 1, 7);
  const n = int(x.n, 2, 99999);
  return {
    from: x.from,
    days: [...new Set(x.days.filter((g): g is number => int(g, 0, 6) !== undefined))].sort((a, b) => a - b),
    ...(w ? { w } : {}),
    ...(n ? { n, u: str(x.u, 12) } : {}),
  };
}
function readHabit(x: unknown): Habit | null {
  if (!isObj(x) || !goodId(x.id) || !str(x.name, 40).trim() || !isDay(x.start)) return null;
  const hist = (Array.isArray(x.hist) ? x.hist : []).map(readGoal).filter((g): g is Goal => !!g)
    .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  if (!hist.length) return null;
  const rem = int(x.rem, 0, 1439);
  const step = int(x.step, 1, 99999);
  const why = str(x.why, 80).trim();
  return {
    id: x.id, name: str(x.name, 40), cue: str(x.cue, 60), part: isPart(x.part) ? x.part : 'gun', start: x.start, hist,
    ...(typeof x.icon === 'string' ? { icon: x.icon.slice(0, 20) } : {}),
    ...(why ? { why } : {}),
    ...(step ? { step } : {}),
    ...(rem !== undefined ? { rem } : {}),
    ...(x.done ? { done: x.done } : {}),
  };
}
export function readPlan(x: unknown): Plan | null {
  if (!isObj(x) || !Array.isArray(x.habits)) return null;
  const seen = new Set<string>();
  const me = readMe(x.me);
  return {
    id: str(x.id, 40) || emptyPlan().id,
    dayEnd: int(x.dayEnd, 0, 5) ?? 3,
    habits: x.habits.map(readHabit).filter((h): h is Habit => !!h && !seen.has(h.id) && !!seen.add(h.id)),
    look: readLook(x.look),
    mola: (Array.isArray(x.mola) ? x.mola : []).filter(
      (m): m is Break => isObj(m) && isDay(m.from) && isDay(m.to) && m.from <= m.to,
    ).map(({ from, to }) => ({ from, to })),
    ...(me ? { me } : {}),
  };
}
export function readLog(x: unknown): Log {
  const out: Log = {};
  if (!isObj(x)) return out;
  for (const d of Object.keys(x)) {
    const l = x[d];
    if (!isDay(d) || !isObj(l)) continue;
    const day: DayLog = {};
    for (const k of Object.keys(l)) {
      const v = l[k];
      if (k === 'n_' ? typeof v === 'string' : typeof v === 'number' && Number.isFinite(v)) day[k] = v as string | number;
    }
    out[d] = day;
  }
  return out;
}

/** Yedek metni. Prototip sayfasının "Verimi kopyala" çıktısıyla aynı biçimdedir. */
export const writeBackup = (data: Data): string => JSON.stringify({ plan: data.plan, log: data.log });

export function readBackup(text: string): Data | null {
  let x: unknown;
  try {
    x = JSON.parse(text.trim());
  } catch {
    return null;
  }
  if (!isObj(x)) return null;
  const plan = readPlan(x.plan);
  return plan && plan.habits.length ? { plan, log: readLog(x.log) } : null;
}
