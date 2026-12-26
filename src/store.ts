import { useSyncExternalStore } from 'react';
import * as A from './core/actions';
import { createCalc, type Calc } from './core/calc';
import { appToday, monthOf } from './core/date';
import { demoData } from './core/demo';
import { emptyPlan } from './core/presets';
import { BACKUP_DAY, eraseData, loadData, saveData } from './core/save';
import type { Data, Day, Habit, Look, Me, Range } from './core/types';
import { storage } from './platform/storage';

export type Toast = { id: number; text: string; undo?: () => void };
export type Sheet =
  | { kind: 'habit'; id: string; day: Day }
  /** `draft`: kaydedilmeden kapatılan ve geri istenen yazılar. */
  | { kind: 'edit'; id?: string; draft?: A.Draft }
  | { kind: 'note'; draft?: string }
  | { kind: 'me'; draft?: Me }
  | { kind: 'break' | 'settings' | 'data' | 'widgets' | 'order' | 'cards' | 'filter' | 'restore' | 'erase' };

export type State = {
  data: Data;
  calc: Calc;
  today: Day;
  /** Selam günün saatine göre değişir. */
  hour: number;
  /** Son yedeğin alındığı gün; hiç alınmadıysa boş. */
  backedUp: Day;
  /** Listede açık olan gün ve takvimdeki ay. */
  sel: Day;
  month: string;
  view: 'bugun' | 'analiz';
  range: Range;
  /** Analizde seçili alışkanlık; boşsa hepsi. */
  only: string;
  /** Örnek grafikler açıkken örnek kayıt. */
  demo: Calc | null;
  sheet: Sheet | null;
  toast: Toast | null;
};

const loaded = loadData(storage);
const first = appToday(loaded.data.plan.dayEnd);
let state: State = {
  data: loaded.data,
  calc: createCalc(loaded.data, first),
  today: first, hour: new Date().getHours(), backedUp: storage.get(BACKUP_DAY) ?? '', sel: first, month: monthOf(first),
  view: 'bugun', range: 30, only: '', demo: null, sheet: null, toast: null,
};

const listeners = new Set<() => void>();
const dataListeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
/** Kayıt ya da gün değişince çalışır: hatırlatmalar ve widget buradan yenilenir. */
export const onDataChange = (f: () => void) => {
  dataListeners.add(f);
  return () => void dataListeners.delete(f);
};
export const getState = () => state;
export function useStore<T>(pick: (s: State) => T): T {
  const read = () => pick(state);
  return useSyncExternalStore(subscribe, read, read);
}
function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((f) => f());
}

let toastId = 0;
export const say = (text: string, undo?: () => void) => set({ toast: { id: ++toastId, text, undo } });
export const hideToast = (id: number) => {
  if (state.toast?.id === id) set({ toast: null });
};
if (loaded.damaged) state.toast = { id: ++toastId, text: 'Kaydın bir bölümü okunamadı, kopyası telefonda duruyor' };

function commit(next: Data, extra: Partial<State> = {}) {
  if (next === state.data) return set(extra);
  const prev = state.data;
  let failed = false;
  try {
    saveData(storage, prev, next);
  } catch {
    failed = true;
  }
  if (failed) return say('Kaydedilemedi, telefonda yer kalmamış olabilir');
  set({ data: next, calc: createCalc(next, state.today), ...extra });
  dataListeners.forEach((f) => f());
}
/** Listeyi değiştirir; "Geri al" görünümü ve arada yapılan işaretleri korur. */
function commitPlan(next: Data, text: string, extra: Partial<State> = {}, fix?: (d: Data) => Data) {
  const before = state.data.plan;
  commit(next, extra);
  if (state.data !== next) return;
  say(text, () => {
    const now = state.data;
    const back = A.withPlan(now, { habits: before.habits, mola: before.mola });
    commit(fix ? fix(back) : back, { toast: null });
  });
}

/** Gün değiştiyse ekranı yeni güne taşır. */
export function tick() {
  const hour = new Date().getHours();
  if (hour !== state.hour) set({ hour });
  const today = appToday(state.data.plan.dayEnd);
  if (today === state.today) return;
  const follow = state.sel === state.today || state.sel > today;
  set({
    today,
    calc: createCalc(state.data, today),
    ...(follow ? { sel: today, month: monthOf(today) } : {}),
  });
  dataListeners.forEach((f) => f());
}

export const go = (d: Day) => set({ sel: d, month: monthOf(d) });
export const setMonth = (month: string) => set({ month });
export const setView = (view: State['view']) => set({ view, demo: null });
export const setRange = (range: Range) => set({ range });
export const setOnly = (only: string) => set({ only, sheet: null });
export const openSheet = (sheet: Sheet | null) => set(sheet ? { sheet, toast: null } : { sheet });
/** Widget'tan gelen `aliskanliklarim://a/<id>` adresi; tanımadığını yok sayar. */
export function openLink(url: string) {
  const id = /^aliskanliklarim:\/\/a\/([\w-]+)$/.exec(url)?.[1];
  if (!id) return;
  tick();
  if (!state.calc.habits.some((h) => h.id === id)) return;
  setView('bugun');
  openSheet({ kind: 'habit', id, day: state.today });
}
/** Kaydedilmemiş yazıyla çıkılınca söyler; "Geri al" pencereyi yazılanlarla yeniden açar. */
export const lost = (sheet: Sheet) => say('Yazdıkların kaydedilmedi', () => set({ sheet, toast: null }));
export const showDemo = (on: boolean) =>
  set({ demo: on ? createCalc(demoData(state.today), state.today) : null, only: '', range: on ? 90 : state.range });

export const mark = (h: Habit, d: Day, v: 0 | 1 | 2) => commit(A.mark(state.data, h, d, v, state.today));
export const setCount = (h: Habit, d: Day, n: number) => commit(A.setCount(state.data, h, d, n, state.today));
export const setNote = (d: Day, text: string) => commit(A.setNote(state.data, d, text), { sheet: null });

export function saveHabit(q: A.Draft) {
  const before = state.data;
  const { today } = state;
  commitPlan(
    A.saveDraft(before, q, today),
    q.id ? 'Kaydedildi' : `${q.name.trim()} eklendi`,
    { sheet: null },
    q.id ? (d) => A.restoreDay(d, before, q.id!, today) : undefined,
  );
}
export const deleteHabit = (h: Habit) =>
  commitPlan(A.removeHabit(state.data, h.id), `${h.name} silindi`, { sheet: null, only: state.only === h.id ? '' : state.only });
export const moveHabit = (id: string, by: -1 | 1) => commit(A.moveHabit(state.data, state.calc.habits, id, by));
export const start = (habits: Habit[], ad: string) => {
  const next = A.withPlan(state.data, { habits });
  commit(ad.trim() ? A.setMe(next, { ...next.plan.me, ad }) : next);
  go(state.today);
};

export const addBreak = (from: Day, to: Day) => commitPlan(A.addBreak(state.data, from, to), 'Mola eklendi', { sheet: null });
export const removeBreak = (i: number) => commitPlan(A.removeBreak(state.data, i), 'Mola silindi', { sheet: null });
export const endBreak = () => commitPlan(A.endBreak(state.data, state.today), 'Mola bitti');

export const saveMe = (me: Me) => {
  commit(A.setMe(state.data, me), { sheet: { kind: 'settings' } });
  say('Kaydedildi');
};
/** Yedek dosyaya yazıldı ya da kopyalandı. */
export function noteBackup(text: string) {
  try {
    storage.set(BACKUP_DAY, state.today);
    set({ backedUp: state.today });
  } catch {
    /* yalnız bir hatırlatma notu; yedeğin kendisi alındı */
  }
  say(text);
}
export const setLook = (patch: Partial<Look>) => commit(A.setLook(state.data, patch));
export function setDayEnd(dayEnd: number) {
  commit(A.withPlan(state.data, { dayEnd }));
  tick();
}

const replace = (data: Data) => {
  const today = appToday(data.plan.dayEnd);
  commit(data, {
    today, calc: createCalc(data, today), sel: today, month: monthOf(today), only: '', demo: null, sheet: null, view: 'bugun',
  });
};
export function restore(data: Data) {
  const before = state.data;
  replace(data);
  if (state.data !== data) return;
  if (before.plan.habits.length) say('Yedek yüklendi', () => { replace(before); set({ toast: null }); });
  else say('Yedek yüklendi');
}
export function eraseAll() {
  const empty: Data = { plan: { ...emptyPlan(), look: state.data.plan.look }, log: {} };
  try {
    eraseData(storage);
  } catch {
    return say('Silinemedi, yeniden dene');
  }
  replace(empty);
  set({ backedUp: '' });
  say('Kayıtların silindi');
}
/** Eski kayıttan gelen, takibi bırakılmış alışkanlığı listeye geri alır. */
export const followAgain = (id: string) =>
  commit(A.withPlan(state.data, { habits: state.data.plan.habits.map((h) => (h.id === id ? { ...h, done: undefined } : h)) }));
