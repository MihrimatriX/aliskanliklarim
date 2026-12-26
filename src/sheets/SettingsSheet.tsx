import * as Clipboard from 'expo-clipboard';
import { View } from 'react-native';
import { writeBackup } from '../core/backup';
import type { Calc } from '../core/calc';
import { fmtTime } from '../core/date';
import { CARD_NAMES, COLOR_NAMES, iconOf, keysOf, MODE_NAMES } from '../core/presets';
import { followAgain, getState, moveHabit, openSheet, say, setDayEnd, setLook, setOnly } from '../store';
import { Button, Card, Icon, IconButton, line, RowButton, Segments, Tap, TIGHT, Txt } from '../ui/base';
import { Group } from '../ui/Field';
import { Panel } from '../ui/Panel';
import { themeOf } from '../ui/palette';
import { useTheme } from '../ui/theme';

const ENDS = [0, 1, 2, 3, 4, 5].map((value) => ({ value, title: fmtTime(value * 60), label: value ? `Gece ${fmtTime(value * 60)}` : 'Gece yarısı' }));
const MODES = keysOf(MODE_NAMES).map((value) => ({ value, title: MODE_NAMES[value] }));

async function copyAll() {
  try {
    await Clipboard.setStringAsync(writeBackup(getState().data));
    say('Verin kopyalandı. Bir yere yapıştırıp sakla.');
  } catch {
    say('Kopyalanamadı, yeniden dene');
  }
}

export function SettingsSheet({ calc }: { calc: Calc }) {
  const t = useTheme();
  const { look, dayEnd, habits } = calc.data.plan;
  const gone = habits.filter((h) => h.done);
  return (
    <Panel title="Kişiselleştir">
      <Group title="Uygulamanın rengi">
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {keysOf(COLOR_NAMES).map((k) => {
            const on = look.renk === k;
            const c = themeOf(k, t.dark);
            return (
              <Tap key={k} id={`renk-${k}`} onPress={() => setLook({ renk: k })} role="radio" state={{ checked: on }} label={COLOR_NAMES[k]} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 4 }}>
                <View style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: on ? t.ink : 'transparent', padding: 3 }}>
                  <View style={{ flex: 1, borderRadius: 19, backgroundColor: c.acc, alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="ok" size={20} color={c.on} />}
                  </View>
                </View>
                <Txt size={14} line={18} w={on ? 600 : 400} maxFontSizeMultiplier={1.1}>{COLOR_NAMES[k]}</Txt>
              </Tap>
            );
          })}
        </View>
      </Group>
      <Group title="Görünüm">
        <Segments id="mod" options={MODES} value={look.mod} onChange={(mod) => setLook({ mod })} />
      </Group>
      <Card>
        <RowButton first title="Satırda önceki günleri göster" on={!!look.tik} onPress={() => setLook({ tik: look.tik ? 0 : 1 })} id="tik" />
        {calc.habits.length > 1 && <RowButton title="Alışkanlıkların sırası" onPress={() => openSheet({ kind: 'order' })} id="sira" />}
        <RowButton title="Analizde görünenler" onPress={() => openSheet({ kind: 'cards' })} id="kartlar" />
      </Card>
      <Group title="Gün ne zaman biter?">
        <Segments id="bitis" size={15} options={ENDS} value={dayEnd} onChange={setDayEnd} />
        <Txt size={15} mut>{dayEnd ? `Gece ${fmtTime(dayEnd * 60)} olana kadar işaretlediklerin önceki güne yazılır.` : 'Yeni gün gece yarısı başlar.'}</Txt>
      </Group>
      {gone.length > 0 && (
        <Card>
          {gone.map((h, i) => (
            <View key={h.id} style={[{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingLeft: 16, paddingRight: 8 }, line(t, !i)]}>
              <Txt style={{ flex: 1 }}>{h.name}</Txt>
              <Tap onPress={() => followAgain(h.id)} label={`${h.name}, yeniden takip et`} style={{ paddingHorizontal: 10 }}><Txt w={600} c={t.acc}>Yeniden takip et</Txt></Tap>
            </View>
          ))}
        </Card>
      )}
      <View style={{ gap: 8 }}>
        <Txt mut>Kayıtların bu telefonda duruyor. Ara sıra kopyasını alıp başka bir yerde saklayabilirsin.</Txt>
        <Button title="Verimi kopyala" kind="soft" onPress={() => void copyAll()} id="kopyala" />
        <Button title="Yedekten yükle" kind="soft" onPress={() => openSheet({ kind: 'restore' })} id="yedek" />
        <Button title="Her şeyi sil" kind="danger" onPress={() => openSheet({ kind: 'erase' })} id="hepsini-sil" />
      </View>
    </Panel>
  );
}

export function OrderSheet({ calc }: { calc: Calc }) {
  const t = useTheme();
  const list = calc.habits;
  return (
    <Panel title="Alışkanlıkların sırası" back={{ kind: 'settings' }}>
      <Card>
        {list.map((h, i) => (
          <View key={h.id} style={[{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 58, paddingLeft: 16, paddingRight: 8 }, line(t, !i)]}>
            <Icon name={iconOf(h)} size={24} color={t.acc} />
            <Txt style={{ flex: 1, paddingLeft: 6 }}>{h.name}</Txt>
            <IconButton id={`yukari-${i}`} name="yukari" label={`${h.name} yukarı`} disabled={!i} onPress={() => moveHabit(h.id, -1)} />
            <IconButton id={`asagi-${i}`} name="asagi" label={`${h.name} aşağı`} disabled={i === list.length - 1} onPress={() => moveHabit(h.id, 1)} />
          </View>
        ))}
      </Card>
      {calc.data.plan.look.sira
        ? <Button title="Günün vaktine göre sırala" kind="soft" onPress={() => setLook({ sira: 0 })} id="vakte-gore" />
        : <Txt mut>Şu an günün vaktine göre sıralı.</Txt>}
    </Panel>
  );
}

export function CardsSheet({ calc }: { calc: Calc }) {
  const { gizli } = calc.data.plan.look;
  return (
    <Panel title="Analizde görünenler" sub="Genel durum hep görünür." back={{ kind: 'settings' }}>
      <Card>
        {keysOf(CARD_NAMES).map((k, i) => (
          <RowButton key={k} id={`kart-${k}`} first={!i} title={CARD_NAMES[k]} on={!gizli.includes(k)} onPress={() => setLook({ gizli: gizli.includes(k) ? gizli.filter((x) => x !== k) : [...gizli, k] })} />
        ))}
      </Card>
    </Panel>
  );
}

export function FilterSheet({ calc, only }: { calc: Calc; only: string }) {
  const t = useTheme();
  const rows = [{ id: '', name: 'Tüm alışkanlıklar' }, ...calc.habits];
  return (
    <Panel title="Neyin analizi?">
      <Card>
        {rows.map((h, i) => (
          <Tap key={h.id} id={`sec-${i}`} onPress={() => setOnly(h.id)} role="radio" state={{ checked: only === h.id }} label={h.name} style={[{ minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 8 }, line(t, !i)]}>
            <Txt style={{ flex: 1 }} w={only === h.id ? 600 : 400} maxFontSizeMultiplier={TIGHT * 1.2}>{h.name}</Txt>
            {only === h.id && <Icon name="ok" color={t.acc} />}
          </Tap>
        ))}
      </Card>
    </Panel>
  );
}
