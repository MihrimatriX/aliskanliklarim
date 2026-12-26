import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add } from '../src/core/date';
import { demoData } from '../src/core/demo';
import { createCalc } from '../src/core/calc';
import { widgetDay, widgetGrid, widgetMonth, widgetOne, widgetPress, widgetRing, widgetWeek } from '../src/core/widget';
import { alis, BUGUN, hesap } from './ortak';

const su = alis('Su', { n: 8, u: 'bardak' }, { step: 3 });
test('listenin düğmesi işaretler, kaldırır ve sayar', () => {
  const c = hesap([alis('a'), su], { [BUGUN]: { a: 2, c_Su: 3 } });
  assert.deepEqual(widgetPress(c, 'a'), { set: 0 });
  assert.deepEqual(widgetPress(c, 'Su'), { count: 6 });
  assert.equal(widgetPress(hesap([su], { [BUGUN]: { Su: 2, c_Su: 8 } }), 'Su'), null, 'dolu hedefe dokunmak bir şey değiştirmez');
  assert.equal(widgetPress(c, 'yok'), null);
  assert.equal(widgetPress(hesap([alis('a', { days: [0] })]), 'a'), null, 'bugün planda değil');
  assert.deepEqual(widgetDay(c).rows.map((r) => [r.action, r.part]), [['Yap', 1], ['3/8', 3 / 8]]);
});
test('halka günün ne kadarının bittiğini söyler', () => {
  assert.deepEqual([widgetRing(hesap([alis('a'), alis('b')], { [BUGUN]: { a: 2 } }))].map((r) => [r.part, r.big]), [[0.5, '1/2']]);
  assert.equal(widgetRing(hesap([])).part, 0);
  assert.equal(widgetRing(hesap([alis('a')], {}, { mola: [{ from: BUGUN, to: BUGUN }] })).label, 'Moladasın');
});
test('tek alışkanlık: seri, biraz ve silinmiş', () => {
  const log = Object.fromEntries([0, 1, 2].map((i) => [add(BUGUN, -i), { a: 2 }]));
  const r = widgetOne(hesap([alis('a')], log), 'a')!;
  assert.deepEqual([r.sub, r.part, r.state], ['Seri 3', 1, 2]);
  assert.equal(widgetOne(hesap([alis('a')], { [BUGUN]: { a: 1 } }), 'a')!.part, 0.5);
  assert.equal(widgetOne(hesap([alis('a', { days: [0] })]), 'a')!.listed, false);
  assert.equal(widgetOne(hesap([alis('a')]), 'silinen'), null);
});
test('hafta tablosu yedi hücre, son hücre bugün', () => {
  const w = widgetWeek(hesap([alis('a')], { [BUGUN]: { a: 2 } }));
  assert.equal(w.days.length, 7);
  assert.equal(w.days[6], 'Pe');
  assert.deepEqual(w.rows[0]!.cells, [0, 0, 0, 0, 0, 0, 2]);
});
test('ay takvimi haftalara tam bölünür, gelecek boş kalır', () => {
  const m = widgetMonth(hesap([alis('a')], { '2026-03-01': { a: 2 }, '2026-03-02': { a: 1 } }), 'a')!;
  const gun = m.weeks.flat().filter((x) => x);
  assert.equal(gun.length, 31);
  assert.ok(m.weeks.every((w) => w.length === 7));
  assert.deepEqual(gun.slice(0, 3).map((x) => x!.tone), [3, 1, 0]);
  assert.equal(gun.at(-1)!.tone, -1);
  assert.equal(gun.filter((x) => x!.today).length, 1);
  assert.equal(widgetMonth(hesap([alis('a')]), 'silinen'), null);
  assert.equal(widgetMonth(hesap([alis('a')]), '')!.name, 'Tüm alışkanlıklar');
});
test('haftalar istenen kadar, bugün son sütunda', () => {
  const g = widgetGrid(hesap([alis('a')], { [BUGUN]: { a: 2 } }), 'a', 20)!;
  assert.equal(g.columns.length, 20);
  assert.deepEqual(g.columns[19]![3], { tone: 3, today: true });
  assert.equal(g.columns[19]![4]!.tone, -1);
});
test('üç yıllık kayıtla otuz alışkanlıkta widget verisi çabuk hazırlanır', () => {
  const d = demoData(BUGUN);
  const habits = Array.from({ length: 30 }, (_, i) => ({ ...d.plan.habits[i % d.plan.habits.length]!, id: `h${i}`, start: '2023-03-12' }));
  const log = Object.fromEntries(Array.from({ length: 1095 }, (_, i) => [add(BUGUN, -i), Object.fromEntries(habits.map((h, k) => [h.id, (i * 7 + k) % 3]))])) as never;
  const t0 = performance.now();
  const c = createCalc({ plan: { ...d.plan, habits: habits.map((h) => ({ ...h, hist: h.hist.map((g) => ({ ...g, from: '2023-03-12' })) })) }, log }, BUGUN);
  widgetDay(c); widgetWeek(c); widgetMonth(c, ''); widgetGrid(c, 'h0', 53); widgetOne(c, 'h1');
  assert.ok(performance.now() - t0 < 1500, `${performance.now() - t0} ms`);
});
