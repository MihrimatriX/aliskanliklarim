import { useState } from 'react';
import { Platform, View } from 'react-native';
import { requestPinWidget, WidgetPreview } from 'react-native-android-widget';
import type { Calc } from '../core/calc';
import { say } from '../store';
import { Button, Txt } from '../ui/base';
import { Panel } from '../ui/Panel';
import { useTheme } from '../ui/theme';
import { draw, NAMES, PICKS, promise, type Name } from './draw';
import { PickList } from './Setup';

const ABOUT: Record<Name, { title: string; text: string; width: number; height: number }> = {
  Bugun: { title: 'Bugün', text: 'Günün listesi. Düğmelerinden işaretlersin.', width: 300, height: 196 },
  Tek: { title: 'Tek alışkanlık', text: 'Büyük bir düğme. Dokununca işaretler.', width: 156, height: 156 },
  Halka: { title: 'Günün halkası', text: 'Bugünün ne kadarı bitti.', width: 156, height: 156 },
  Hafta: { title: 'Son 7 gün', text: 'Bütün alışkanlıkların son haftası.', width: 300, height: 196 },
  Ay: { title: 'Ay takvimi', text: 'Bu ay, tek bir alışkanlık ya da hepsi.', width: 300, height: 260 },
  Izgara: { title: 'Haftalar', text: 'Bir alışkanlığın son aylarına tek bakış.', width: 300, height: 156 },
};
const HOW = 'Ana ekranında boş bir yere uzun bas, Widget\'lar içinden Alışkanlıklarım\'ı seç.';

/** Hazır widget'lar, kişinin kendi kaydıyla. */
export function Gallery({ calc }: { calc: Calc }) {
  const t = useTheme();
  const [picking, setPicking] = useState<Name | null>(null);
  const first = calc.habits[0]?.id ?? '';
  const pin = async (name: Name, id: string) => {
    setPicking(null);
    if (PICKS.includes(name)) promise(name, id);
    const asked = (Platform.Version as number) >= 26 && (await requestPinWidget({ widgetName: name }).catch(() => false));
    if (!asked) say(HOW);
  };
  if (picking) {
    return (
      <Panel key="sec" title="Widget neyi göstersin?" sub={ABOUT[picking].title} back={{ kind: 'widgets' }} onBack={() => setPicking(null)}>
        <PickList calc={calc} name={picking} onPick={(id) => void pin(picking, id)} />
      </Panel>
    );
  }
  return (
    <Panel title="Ana ekran widget'ları" sub="Uygulamayı açmadan gör ve işaretle." back={{ kind: 'settings' }}>
      {NAMES.map((name) => {
        const { title, text, width, height } = ABOUT[name];
        return (
          <View key={name} style={{ gap: 10 }}>
            <View>
              <Txt w={600}>{title}</Txt>
              <Txt size={15} mut>{text}</Txt>
            </View>
            <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={{ alignItems: 'center', backgroundColor: t.fill, borderRadius: 18, paddingVertical: 16 }}>
              <WidgetPreview width={width} height={height} renderWidget={(size) => draw(name, calc, name === 'Ay' ? '' : first, t, size)} />
            </View>
            <Button title="Ana ekrana ekle" kind="soft" label={`${title} widget'ını ana ekrana ekle`} onPress={() => (PICKS.includes(name) && calc.habits.length > 1 ? setPicking(name) : void pin(name, name === 'Ay' ? '' : first))} id={`widget-ekle-${name}`} />
          </View>
        );
      })}
      <Txt size={15} mut>{HOW} Sonradan kaldırmak için widget'a uzun bas.</Txt>
    </Panel>
  );
}
