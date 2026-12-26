import type { ReactElement } from 'react';
import type { Calc } from '../core/calc';
import { WIDGET } from '../core/save';
import { widgetDay, widgetGrid, widgetMonth, widgetOne, widgetRing, widgetWeek } from '../core/widget';
import { storage } from '../platform/storage';
import { themeOf, type Theme } from '../ui/palette';
import type { Size } from './parts';
import { TodayWidget } from './TodayWidget';
import { GridWidget, gridFit, MonthWidget, OneWidget, RingWidget, WeekWidget } from './Widgets';

/** `app.json` içindeki adlar. */
export const NAMES = ['Bugun', 'Tek', 'Halka', 'Hafta', 'Ay', 'Izgara'] as const;
export type Name = (typeof NAMES)[number];
/** Bir alışkanlığa bağlanan widget'lar. */
export const PICKS: Name[] = ['Tek', 'Ay', 'Izgara'];

/* Seçim `w-<widget no>` anahtarında durur. Uygulamadan eklenince numara henüz belli olmadığı
   için seçim önce `w-yeni-<ad>` olarak yazılır, widget gelince üstüne geçer. */
const FRESH = 10 * 60_000;
export const choose = (widgetId: number, id: string) => storage.set(WIDGET + widgetId, id);
export const chosen = (widgetId: number) => storage.get(WIDGET + widgetId);
export const forget = (widgetId: number) => storage.remove(WIDGET + widgetId);
export const promise = (name: Name, id: string) => storage.set(`${WIDGET}yeni-${name}`, `${Date.now()} ${id}`);
export function claim(name: Name, widgetId: number) {
  const key = `${WIDGET}yeni-${name}`;
  const [at, id = ''] = (storage.get(key) ?? '').split(' ');
  storage.remove(key);
  if (at && Date.now() - +at < FRESH) choose(widgetId, id);
}
/** Seçim yapılmadıysa: takvimde hepsi, öbürlerinde ilk alışkanlık. */
export const pickOf = (calc: Calc, name: Name, widgetId: number) => chosen(widgetId) ?? (name === 'Ay' ? '' : calc.habits[0]?.id ?? '');

/** Bazı ana ekranlar ölçüyü bildirmez; o zaman orta bir boy kabul edilir. */
const known = (x: number) => (x >= 40 ? x : 160);

export function draw(name: Name, calc: Calc, id: string, t: Theme, given: Size): ReactElement {
  const size = { width: known(given.width), height: known(given.height) };
  const need = !calc.habits.length && PICKS.includes(name);
  if (need || name === 'Bugun') return <TodayWidget day={widgetDay(calc)} t={t} size={size} />;
  switch (name) {
    case 'Tek': return <OneWidget data={widgetOne(calc, id)} t={t} size={size} />;
    case 'Halka': return <RingWidget data={widgetRing(calc)} t={t} size={size} />;
    case 'Hafta': return <WeekWidget data={widgetWeek(calc)} t={t} size={size} />;
    case 'Ay': return <MonthWidget data={widgetMonth(calc, id)} t={t} size={size} />;
    case 'Izgara': return <GridWidget data={widgetGrid(calc, id, gridFit(size).weeks)} t={t} size={size} />;
  }
}

/** Açık ve koyu çizim. Uygulamada biri seçildiyse widget de öyle kalır, yoksa telefona uyar. */
export function both(name: Name, calc: Calc, id: string, size: Size) {
  const { renk, mod } = calc.data.plan.look;
  return {
    light: draw(name, calc, id, themeOf(renk, mod === 'koyu'), size),
    dark: draw(name, calc, id, themeOf(renk, mod !== 'acik'), size),
  };
}
