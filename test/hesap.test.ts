import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as A from '../src/core/actions';
import { createCalc } from '../src/core/calc';
import { add } from '../src/core/date';
import { widgetDay, widgetPress } from '../src/core/widget';
import type { Log } from '../src/core/types';
import { alis, BUGUN, hesap, veri } from './ortak';

const onGun = (deger: number): Log => Object.fromEntries(Array.from({ length: 71 }, (_, i) => [add(BUGUN, -i), { a: deger }]));

test('hep yapan yüzde 100, hiç yapmayan 0', () => {
  assert.equal(hesap([alis('a')], onGun(2)).rate(alis('a')), 100);
  assert.equal(hesap([alis('a')]).rate(alis('a')), 0);
});
test('mola günü oranı düşürmez', () => {
  const log = onGun(2);
  const mola = [{ from: add(BUGUN, -10), to: add(BUGUN, -5) }];
  for (let i = 5; i <= 10; i++) delete log[add(BUGUN, -i)];
  assert.ok(hesap([alis('a')], log).rate(alis('a')) < 100);
  assert.equal(hesap([alis('a')], log, { mola }).rate(alis('a')), 100);
});
test('sayılı gün ancak hedefe ulaşınca yapılmış sayılır', () => {
  const h = alis('a', { n: 3, u: 'bardak' });
  let d = veri([h]);
  for (const [n, yapildi] of [[1, false], [2, false], [3, true], [4, true], [2, false]] as const) {
    d = A.setCount(d, h, BUGUN, n, BUGUN);
    assert.equal(createCalc(d, BUGUN).isDone(h, BUGUN), yapildi, String(n));
  }
});
test('widget bugünü gösterir, düğmesi doğru değeri yazar', () => {
  const h = [alis('a'), alis('s', { n: 3, u: 'x' }), alis('p', { days: [0] })];
  let c = hesap(h, { [BUGUN]: { c_s: 2, s: 0 } });
  const g = widgetDay(c);
  assert.deepEqual(g.rows.map((r) => [r.id, r.action]), [['a', 'Yap'], ['s', '2/3']]);
  assert.equal(g.status, '0 / 2');
  assert.deepEqual(widgetPress(c, 'a'), { set: 2 });
  assert.deepEqual(widgetPress(c, 's'), { count: 3 });
  assert.equal(widgetPress(c, 'p'), null);
  assert.equal(widgetPress(c, 'yok'), null);
  c = hesap(h, { [BUGUN]: { a: 2, s: 2, c_s: 3 } });
  assert.deepEqual(widgetPress(c, 'a'), { set: 0 });
  assert.equal(widgetPress(c, 's'), null);
  assert.equal(widgetDay(hesap([])).empty, 'İlk alışkanlığını eklemek için dokun.');
});
