import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as A from '../src/core/actions';
import { readBackup, writeBackup } from '../src/core/backup';
import { demoData } from '../src/core/demo';
import { eraseData, loadData, saveData } from '../src/core/save';
import { alis, BUGUN, depo, veri } from './ortak';

test('yazılan kayıt olduğu gibi geri okunur', () => {
  const d = demoData(BUGUN);
  const { store } = depo();
  saveData(store, null, d);
  const geri = loadData(store);
  assert.equal(geri.damaged, false);
  assert.deepEqual(geri.data, JSON.parse(JSON.stringify(d)));
  assert.deepEqual(readBackup(writeBackup(d)), JSON.parse(JSON.stringify(d)));
});
test('bir işaret yalnız kendi ayını yazar', () => {
  const d = demoData(BUGUN);
  const { store, yazilan } = depo();
  saveData(store, null, d);
  yazilan.length = 0;
  saveData(store, d, A.mark(d, d.plan.habits[0]!, '2026-02-03', 0, BUGUN));
  assert.deepEqual(yazilan, ['m-2026-02']);
});
test('bozuk parça kenara konur, gerisi okunur', () => {
  const { store, m } = depo();
  saveData(store, null, veri([alis('a')], { '2026-02-01': { a: 2 }, '2026-03-01': { a: 2 } }));
  m.set('m-2026-02', '{yarım');
  const r = loadData(store);
  assert.equal(r.damaged, true);
  assert.equal(m.get('bozuk-m-2026-02'), '{yarım');
  assert.deepEqual(r.data.log, { '2026-03-01': { a: 2 } });
  eraseData(store);
  assert.equal(m.size, 0);
});
test('yedek olmayan metin reddedilir, bozuk alanlar ayıklanır', () => {
  for (const x of ['', 'merhaba', '[]', '{"plan":{}}', '{"plan":{"habits":[]}}', 'null']) assert.equal(readBackup(x), null, x);
  const d = readBackup(JSON.stringify({
    plan: { habits: [alis('a'), alis('a'), { id: '__proto__' }, alis('b', {}, { rem: 9999 })], dayEnd: 99, look: { renk: 'toString' }, mola: [{ from: 'x', to: 'y' }] },
    log: { '2026-02-30': { a: 2 }, '2026-02-01': { a: 2, b: 'metin', n_: 'not' } },
  }))!;
  assert.deepEqual(d.plan.habits.map((h) => h.id), ['a', 'b']);
  assert.equal(d.plan.habits[1]!.rem, undefined);
  assert.equal(d.plan.dayEnd, 3);
  assert.equal(d.plan.look.renk, 'yesil');
  assert.deepEqual(d.plan.mola, []);
  assert.deepEqual(d.log, { '2026-02-01': { a: 2, n_: 'not' } });
});
test('hedef değişikliği geçmişi değiştirmez', () => {
  const d = veri([alis('a')]);
  const y = A.saveDraft(d, { ...A.draftOf(d.plan.habits[0]!, BUGUN), n: 5, u: 'sayfa' }, BUGUN).plan.habits[0]!;
  assert.equal(y.hist.length, 2);
  assert.equal(y.hist[0]!.n, undefined);
  assert.deepEqual([y.hist[1]!.from, y.hist[1]!.n], [BUGUN, 5]);
});
