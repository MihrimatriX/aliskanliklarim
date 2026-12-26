import { monthOf } from './date';
import { readLog, readPlan } from './backup';
import { emptyPlan } from './presets';
import type { Data, Log } from './types';

export type Store = {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
};

const PLAN = 'plan';
const MONTH = /^m-\d{4}-\d\d$/;

/**
 * Plan tek anahtarda, günler ay ay durur; bir işaret yalnız o ayı yeniden yazar.
 * Okunamayan bir kayıt silinmez, `bozuk-` önekiyle kenara konur.
 */
export function loadData(store: Store): { data: Data; damaged: boolean } {
  let damaged = false;
  const read = <T>(key: string, parse: (x: unknown) => T | null): T | null => {
    const raw = store.get(key);
    if (raw === null) return null;
    try {
      const v = parse(JSON.parse(raw));
      if (v !== null) return v;
    } catch {
      /* aşağıda kenara konuyor */
    }
    damaged = true;
    store.set(`bozuk-${key}`, raw);
    return null;
  };
  const plan = read(PLAN, readPlan) ?? emptyPlan();
  const log: Log = {};
  for (const key of store.keys()) if (MONTH.test(key)) Object.assign(log, read(key, readLog));
  return { data: { plan, log }, damaged };
}

const group = (log: Log): Map<string, Log> => {
  const out = new Map<string, Log>();
  for (const d of Object.keys(log)) {
    const m = monthOf(d);
    let g = out.get(m);
    if (!g) out.set(m, (g = {}));
    g[d] = log[d]!;
  }
  return out;
};

/** Yalnız değişen parçaları yazar. */
export function saveData(store: Store, prev: Data | null, next: Data): void {
  if (prev?.plan !== next.plan) store.set(PLAN, JSON.stringify(next.plan));
  if (prev?.log === next.log) return;
  const changed = new Set<string>();
  for (const d of Object.keys(next.log)) if (prev?.log[d] !== next.log[d]) changed.add(monthOf(d));
  for (const d of Object.keys(prev?.log ?? {})) if (!(d in next.log)) changed.add(monthOf(d));
  if (!changed.size) return;
  const months = group(next.log);
  for (const m of changed) {
    const days = months.get(m);
    if (days) store.set(`m-${m}`, JSON.stringify(days));
    else store.remove(`m-${m}`);
  }
}

/** Kaydın kendisi olmayan küçük bilgiler: son yedeğin günü (`yedek`) ve widget seçimleri (`w-…`). */
export const BACKUP_DAY = 'yedek';
export const WIDGET = 'w-';

export function eraseData(store: Store): void {
  for (const key of store.keys()) if (key === PLAN || MONTH.test(key) || key.startsWith('bozuk-') || key.startsWith(WIDGET) || key === BACKUP_DAY) store.remove(key);
}
