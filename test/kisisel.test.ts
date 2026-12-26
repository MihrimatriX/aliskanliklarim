import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as A from '../src/core/actions';
import { readBackup, writeBackup } from '../src/core/backup';
import { stepFor } from '../src/core/calc';
import { fmtDayOf } from '../src/core/date';
import { iconXml } from '../src/core/icons';
import { iconOf, letters } from '../src/core/presets';
import { planReminders } from '../src/core/reminders';
import { BACKUP_DAY, eraseData, loadData, saveData, WIDGET } from '../src/core/save';
import { greeting, partName, partTime, rowText } from '../src/core/text';
import { alis, BUGUN, depo, hesap, veri } from './ortak';

test('kişinin bilgileri kaydedilir, yedeğe girer ve geri okunur', () => {
  const d = A.setMe(veri([alis('a')]), { ad: '  Ayşe ', soz: 'Küçük adımlar', vakit: { sabah: { ad: 'İşten önce', saat: 6 * 60 + 45 }, gun: { ad: ' ' } } });
  assert.deepEqual(d.plan.me, { ad: 'Ayşe', soz: 'Küçük adımlar', vakit: { sabah: { ad: 'İşten önce', saat: 405 } } });
  const { store } = depo();
  saveData(store, null, d);
  assert.deepEqual(loadData(store).data.plan.me, d.plan.me);
  assert.deepEqual(readBackup(writeBackup(d))!.plan.me, d.plan.me);
  assert.equal(A.setMe(d, { ad: ' ', soz: '' }).plan.me, undefined);
});
test('bozuk bilgi ayıklanır, uzun yazı kesilir', () => {
  const oku = (me: unknown) => readBackup(JSON.stringify({ plan: { habits: [alis('a')], me }, log: {} }))!.plan.me;
  for (const x of [null, 5, 'a', [], {}, { ad: 5, vakit: 7 }, { vakit: { sabah: { saat: 5000 }, x: { ad: 'a' } } }]) assert.equal(oku(x), undefined);
  assert.equal(oku({ ad: 'a'.repeat(90) })!.ad!.length, 24);
});
test('1.0 sürümünün kaydı olduğu gibi açılır', () => {
  const eski = { id: 'p', dayEnd: 3, habits: [alis('a', { n: 8, u: 'bardak' })], look: { renk: 'mavi', mod: 'koyu', tik: 1, sira: 0, gizli: [] }, mola: [] };
  const { store } = depo({ plan: JSON.stringify(eski), 'm-2026-03': JSON.stringify({ '2026-03-01': { c_a: 5, a: 0 } }) });
  const { data, damaged } = loadData(store);
  assert.equal(damaged, false);
  assert.deepEqual(data.plan.look, { ...eski.look, bolum: 0 });
  assert.deepEqual(data.plan.habits, eski.habits);
  assert.deepEqual(data.log, { '2026-03-01': { c_a: 5, a: 0 } });
});
test('vaktin adı ve saati kişininkidir, yoksa alışılan', () => {
  const plan = { me: { vakit: { aksam: { ad: 'Yatmadan', saat: 1350 } } } };
  assert.deepEqual([partName(plan, 'aksam'), partTime(plan, 'aksam')], ['Yatmadan', 1350]);
  assert.deepEqual([partName(plan, 'sabah'), partTime(plan, 'sabah')], ['Sabah', 480]);
  const h = alis('a', {}, { part: 'aksam' });
  assert.equal(rowText(hesap([h], {}, plan), h, BUGUN), 'Yatmadan');
});
test('selam saate uyar', () => {
  assert.deepEqual([0, 4, 5, 10, 11, 17, 18, 21, 22, 23].map(greeting), [
    'İyi geceler', 'İyi geceler', 'Günaydın', 'Günaydın', 'İyi günler', 'İyi günler', 'İyi akşamlar', 'İyi akşamlar', 'İyi geceler', 'İyi geceler']);
});
test('neden, adım ve harfler alışkanlıkla kaydedilir', () => {
  const d = veri([alis('Su', { n: 2000, u: 'ml' })]);
  const h = A.saveDraft(d, { ...A.draftOf(d.plan.habits[0]!, BUGUN), why: ' Başım ağrımasın ', step: 250, icon: 'harf:su' }, BUGUN).plan.habits[0]!;
  assert.deepEqual([h.why, h.step, iconOf(h), stepFor(h, BUGUN)], ['Başım ağrımasın', 250, 'harf:SU', 250]);
  assert.equal(h.hist.length, 1, 'hedef değişmedi');
  const r = readBackup(writeBackup(veri([h])))!.plan.habits[0]!;
  assert.deepEqual([r.why, r.step, r.icon], [h.why, 250, h.icon]);
  assert.equal(stepFor({ ...h, step: 9999 }, BUGUN), 2000, 'adım hedefi geçmez');
  assert.equal(planReminders(hesap([{ ...h, rem: 480 }]), new Date(2026, 2, 12, 6))[0]!.body.includes('Başım ağrımasın'), true);
  const bos = A.saveDraft(veri([h]), { ...A.draftOf(h, BUGUN), why: '', step: 0, icon: '' }, BUGUN).plan.habits[0]!;
  assert.deepEqual([bos.why, bos.step, iconOf(bos)], [undefined, undefined, 'su']);
});
test('harfler Türkçe büyür, işaretler çizime girmez', () => {
  assert.deepEqual(['i', 'ış', 'a<b', '<&', 'spor', '3a'].map(letters), ['İ', 'IŞ', 'AB', '', 'SP', '3A']);
  assert.equal(iconOf({ name: 'x', part: 'gun', icon: 'harf:<>' }), 'gunduz');
  assert.match(iconXml('harf:AB', '#000000'), />AB<\/text>/);
});
test('başka yılın günü yılıyla yazılır', () => {
  assert.deepEqual([fmtDayOf('2026-01-02', BUGUN), fmtDayOf('2025-12-31', BUGUN)], ['2 Ocak', '31 Aralık 2025']);
});
test('her şeyi sil, yedek günüyle widget seçimlerini de siler', () => {
  const { store, m } = depo({ [BACKUP_DAY]: BUGUN, [`${WIDGET}12`]: 'a', plan: '{}', baska: 'x' });
  eraseData(store);
  assert.deepEqual([...m.keys()], ['baska']);
});
