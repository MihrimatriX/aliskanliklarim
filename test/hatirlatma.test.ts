import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planReminders } from '../src/core/reminders';
import { localDay } from '../src/core/date';
import { alis, BUGUN, hesap } from './ortak';

const sabah = new Date(2026, 2, 12, 6, 0);
const gunler = (l: ReturnType<typeof planReminders>) => l.map((r) => localDay(r.at));

test('her gün, seçilen saatte, 30 gün ileriye kurulur', () => {
  const l = planReminders(hesap([alis('Su', {}, { rem: 8 * 60 + 5 })]), sabah);
  assert.equal(l.length, 30);
  assert.deepEqual([l[0]!.at.getHours(), l[0]!.at.getMinutes()], [8, 5]);
  assert.equal(gunler(l)[0], BUGUN);
  assert.equal(l[0]!.title, 'Su');
});
test('geçmiş saat, yapılmış gün, planda olmayan gün ve mola atlanır', () => {
  const h = alis('Su', { days: [3, 4] }, { rem: 480 });
  assert.equal(gunler(planReminders(hesap([h]), new Date(2026, 2, 12, 8, 0)))[0], '2026-03-13');
  assert.equal(gunler(planReminders(hesap([h], { [BUGUN]: { Su: 2 } }), sabah))[0], '2026-03-13');
  assert.equal(gunler(planReminders(hesap([h], { [BUGUN]: { Su: 1 } }), sabah))[0], '2026-03-13', 'biraz yapmak da sayılır');
  assert.equal(gunler(planReminders(hesap([h], { [BUGUN]: { Su: 0 } }), sabah))[0], BUGUN);
  assert.deepEqual(gunler(planReminders(hesap([h], {}, { mola: [{ from: BUGUN, to: '2026-03-19' }] }), sabah)).slice(0, 2), ['2026-03-20', '2026-03-26']);
});
test('gece yarısından sonraki saat, bitmemiş günün hatırlatmasıdır', () => {
  const l = planReminders(hesap([alis('Uyku', {}, { rem: 30 })], {}, { dayEnd: 3 }), sabah);
  assert.equal(gunler(l)[0], '2026-03-13');
  assert.equal(l[0]!.at.getHours(), 0);
  assert.equal(gunler(planReminders(hesap([alis('Uyku', {}, { rem: 30 })], {}, { dayEnd: 0 }), sabah))[0], '2026-03-13');
});
test('haftalık hedef dolunca o hafta susar', () => {
  const h = alis('Spor', { w: 2 }, { rem: 480 });
  const log = { '2026-03-09': { Spor: 2 }, '2026-03-10': { Spor: 2 } };
  assert.equal(gunler(planReminders(hesap([h], log), sabah))[0], '2026-03-16');
  assert.equal(gunler(planReminders(hesap([h], { '2026-03-09': { Spor: 2 } }), sabah))[0], BUGUN);
});
test('aynı dakikadakiler birleşir, sayılı hedefte nerede kalındığı yazar', () => {
  const l = planReminders(hesap([alis('Su', { n: 8, u: 'bardak' }, { rem: 480 }), alis('Kitap', {}, { rem: 480 })], { [BUGUN]: { Su: 0, c_Su: 3 } }), sabah);
  assert.equal(l.length, 30);
  assert.equal(l[0]!.title, 'Alışkanlıkların');
  assert.match(l[0]!.body, /Su \(3 \/ 8\)/);
  assert.match(l[1]!.body, /^Su, Kitap$|^Kitap, Su$/);
});
test('telefonun sınırı aşılmaz ve en yakınlar kalır', () => {
  const l = planReminders(hesap([1, 2, 3, 4].map((i) => alis(`A${i}`, {}, { rem: 480 + i }))), sabah, 60);
  assert.equal(l.length, 60);
  assert.ok(l.every((r, i) => !i || r.at >= l[i - 1]!.at));
});
