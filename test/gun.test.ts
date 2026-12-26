import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, appToday, dow, isDay, monday, monthDays, shiftMonth } from '../src/core/date';

test('gün eklemek ay, yıl ve artık yıl sınırını geçer', () => {
  assert.equal(add('2026-12-31', 1), '2027-01-01');
  assert.equal(add('2028-02-28', 1), '2028-02-29');
  assert.equal(add('2026-03-01', -1), '2026-02-28');
  let d = '2020-01-01';
  for (let i = 0; i < 4000; i++) { const n = add(d, 1); assert.equal(dow(n), (dow(d) + 1) % 7); assert.equal(add(n, -1), d); d = n; }
});
test('hafta pazartesi başlar', () => {
  assert.equal(dow('2026-12-26'), 5);
  assert.equal(monday('2026-12-27'), '2026-12-21');
  assert.equal(monday('2026-12-21'), '2026-12-21');
});
test('gece günün bittiği saate kadar önceki gün sayılır', () => {
  assert.equal(appToday(3, new Date(2026, 0, 1, 2, 59)), '2025-12-31');
  assert.equal(appToday(3, new Date(2026, 0, 1, 3, 0)), '2026-01-01');
  assert.equal(appToday(0, new Date(2026, 0, 1, 0, 0)), '2026-01-01');
});
test('ay yardımcıları ve gün denetimi', () => {
  assert.equal(monthDays('2028-02').length, 29);
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  for (const x of ['2026-02-30', '2026-1-1', 'dün', 5, null]) assert.equal(isDay(x), false, String(x));
  assert.equal(isDay('2026-02-28'), true);
});
