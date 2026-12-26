import { useEffect, useRef, useState } from 'react';
import { Linking, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import { draftError, draftOf, emptyDraft, type Draft } from '../core/actions';
import { stepOf } from '../core/calc';
import { DAYS_LONG, DAYS_SHORT } from '../core/date';
import { iconOf, PICKABLE } from '../core/presets';
import { PART_NAME } from '../core/text';
import type { Day, Habit, Part } from '../core/types';
import { allowReminders, remindersAllowed } from '../platform/notify';
import { say, saveHabit } from '../store';
import { Button, Card, Icon, RowButton, Segments, Tap, Txt } from '../ui/base';
import { digits, Group, Input, type InputRef } from '../ui/Field';
import { Panel } from '../ui/Panel';
import { PickerField } from '../ui/PickerField';
import { useTheme } from '../ui/theme';

const PARTS = (['sabah', 'gun', 'aksam'] as const).map((value) => ({ value, title: PART_NAME[value] }));
const DAYS = DAYS_SHORT.map((title, value) => ({ value, title, label: DAYS_LONG[value] }));
const TIMES = [1, 2, 3, 4, 5, 6].map((value) => ({ value, title: String(value), label: `Haftada ${value} kez` }));
/** Hatırlatma ilk açıldığında gelen saat. */
const USUAL: Record<Part, number> = { sabah: 8 * 60, gun: 12 * 60 + 30, aksam: 21 * 60 };

function IconPicker({ q, onPick }: { q: Draft; onPick: (icon: string) => void }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const box = (on: boolean) => ({ height: 48, borderRadius: 12, alignItems: 'center', backgroundColor: on ? t.soft : t.fill, borderWidth: 2, borderColor: on ? t.acc : t.fill }) as const;
  return (
    <Card>
      <Tap id="simge" onPress={() => setOpen(!open)} label={q.icon ? 'Simge: kendin seçtin' : 'Simge: adına göre seçiliyor'} state={{ expanded: open }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, minHeight: 58, paddingLeft: 16, paddingRight: 14 }}>
        <Icon name={iconOf({ name: q.name, part: q.part, icon: q.icon })} size={26} color={t.acc} />
        <Txt style={{ flex: 1 }}>{q.icon ? 'Kendin seçtin' : 'Adına göre seçiliyor'}</Txt>
        <Icon name={open ? 'yukari' : 'asagi'} size={20} color={t.mut} />
      </Tap>
      {open && (
        <View style={{ padding: 12, paddingTop: 0, gap: 8 }}>
          <Tap id="simge-oto" onPress={() => onPick('')} role="radio" state={{ checked: !q.icon }} style={box(!q.icon)}><Txt size={16}>Otomatik</Txt></Tap>
          {[0, 7, 14].map((r) => (
            <View key={r} style={{ flexDirection: 'row', gap: 6 }}>
              {PICKABLE.slice(r, r + 7).map((k, i) => (
                <Tap key={k} id={`simge-${k}`} onPress={() => onPick(k)} role="radio" state={{ checked: q.icon === k }} label={`Simge ${r + i + 1}`} style={[box(q.icon === k), { flex: 1 }]}>
                  <Icon name={k} size={24} color={t.ink} />
                </Tap>
              ))}
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

export function EditSheet({ h, today }: { h: Habit | undefined; today: Day }) {
  const t = useTheme();
  const [start] = useState(() => (h ? draftOf(h, today) : emptyDraft()));
  const [q, setQ] = useState(start);
  const [goalField, setGoalField] = useState(String(start.n || 8));
  const [blocked, setBlocked] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const reveal = useRef(false);
  const name = useRef<InputRef>(null);
  const goal = useRef<InputRef>(null);
  const put = (patch: Partial<Draft>) => setQ((old) => ({ ...old, ...patch }));
  const counted = q.n > 0 || goalField === '';

  /* Saat kurulu ama telefonda izin sonradan kapatılmışsa söyle. */
  useEffect(() => {
    if (start.rem !== undefined) void remindersAllowed().then((ok) => setBlocked(!ok));
  }, [start]);

  const save = () => {
    /* Kutu boş bırakıldıysa hedef eksik sayılır. */
    const draft = goalField === '' && counted ? { ...q, n: 1 } : q;
    const error = draftError(draft);
    if (!error) return saveHabit(draft);
    say(error);
    if (!draft.name.trim()) name.current?.focus();
    else if (draft.n === 1) goal.current?.focus();
  };
  const remind = async () => {
    if (q.rem !== undefined) return put({ rem: undefined });
    const answer = await allowReminders();
    reveal.current = answer === 'blocked' ? !blocked : answer === 'ok';
    setBlocked(answer === 'blocked');
    if (answer === 'ok') put({ rem: USUAL[q.part] });
  };

  /* Saat satırı altta, düğmenin arkasında açılıyor; görünecek kadar kaydır. */
  const reminderLayout = (e: LayoutChangeEvent) => {
    if (!reveal.current) return;
    reveal.current = false;
    const y = Math.max(0, e.nativeEvent.layout.y - 160);
    setTimeout(() => scroll.current?.scrollTo({ y, animated: true }), 50);
  };

  return (
    <Panel scroll={scroll} title={h ? 'Alışkanlığı düzenle' : 'Yeni alışkanlık'} dirty={q !== start} footer={<Button title="Kaydet" onPress={save} id="kaydet" />}>
      <Group title="Ne yapacaksın?">
        <Input ref={name} testID="ad" value={q.name} onChangeText={(x) => put({ name: x })} maxLength={40} placeholder="Kitap okumak" accessibilityLabel="Ne yapacaksın?" autoFocus={!h} returnKeyType="done" />
      </Group>
      <Group title="Günün hangi vakti?">
        <Segments id="vakit" options={PARTS} value={q.part} onChange={(part) => put({ part })} />
      </Group>
      <Group title="Neyin ardından? (isteğe bağlı)">
        <Input testID="ardindan" value={q.cue} onChangeText={(cue) => put({ cue })} maxLength={60} placeholder="Kahvaltıdan sonra" accessibilityLabel="Neyin ardından? İsteğe bağlı" returnKeyType="done" />
      </Group>
      <Group title="Ne sıklıkta?">
        <Segments id="siklik" options={[{ value: 0, title: 'Belirli günler' }, { value: 1, title: 'Haftada birkaç kez' }]} value={q.w ? 1 : 0} onChange={(v) => put({ w: v ? q.w || 3 : 0 })} />
        {q.w ? (
          <>
            <Segments id="kez" options={TIMES} value={q.w} onChange={(w) => put({ w })} />
            <Txt size={15} mut>Haftada {q.w} kez, hangi gün olduğu fark etmez.</Txt>
          </>
        ) : (
          <Segments id="gun" size={15} many options={DAYS} value={q.days} onChange={(d) => put({ days: q.days.includes(d) ? q.days.filter((x) => x !== d) : [...q.days, d] })} />
        )}
      </Group>
      <Group title="Günde ne kadar?">
        <Segments id="miktar" options={[{ value: 0, title: 'Bir kez' }, { value: 1, title: 'Sayarak' }]} value={counted ? 1 : 0} onChange={(v) => { setGoalField(goalField || '8'); put({ n: v ? q.n || digits(goalField) || 8 : 0 }); }} />
        {counted && (
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Input ref={goal} testID="hedef" value={goalField} onChangeText={(x) => { const v = x.replace(/\D/g, '').slice(0, 5); setGoalField(v); put({ n: digits(v) }); }} keyboardType="number-pad" selectTextOnFocus maxLength={5} accessibilityLabel="Günlük hedef sayı" style={{ width: 110 }} />
              <Input testID="birim" value={q.u} onChangeText={(u) => put({ u })} maxLength={12} placeholder="bardak" accessibilityLabel="Birim" autoCapitalize="none" style={{ flex: 1, minWidth: 0 }} />
            </View>
            <Txt size={15} mut>{q.n > 1 ? `Listede her dokunuş ${stepOf(q.n)} ekler. Gün, ${q.n} olunca tamamlanır.` : 'Hedef en az 2 olsun.'}</Txt>
          </>
        )}
      </Group>
      <View onLayout={reminderLayout}><Group title="Hatırlatma">
        <Card><RowButton first title="Bildirimle hatırlat" on={q.rem !== undefined} onPress={remind} id="hatirlat" /></Card>
        {q.rem !== undefined && (
          <>
            <PickerField mode="time" label="Hatırlatma saati" value={q.rem} onChange={(rem) => put({ rem })} />
            <Txt size={15} mut>Yaptığın gün ve molada bildirim gelmez.</Txt>
          </>
        )}
        {blocked && (
          <View style={{ gap: 4 }}>
            <Txt size={15}>Bildirim izni kapalı. Telefonun ayarlarından açınca buradan yeniden deneyebilirsin.</Txt>
            <Tap id="izin" onPress={() => void Linking.openSettings()} style={{ alignSelf: 'flex-start' }}><Txt w={600} c={t.acc}>Ayarları aç</Txt></Tap>
          </View>
        )}
      </Group></View>
      <Group title="Simge"><IconPicker q={q} onPick={(icon) => put({ icon })} /></Group>
    </Panel>
  );
}
