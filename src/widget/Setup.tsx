import { useEffect } from 'react';
import { BackHandler, ScrollView, View } from 'react-native';
import type { WidgetConfigurationScreenProps } from 'react-native-android-widget';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Calc } from '../core/calc';
import { iconOf } from '../core/presets';
import { useStore } from '../store';
import { Button, Card, Icon, line, Tap, Txt } from '../ui/base';
import { useAppFonts } from '../ui/fonts';
import { ThemeProvider, useTheme } from '../ui/theme';
import { both, choose, chosen, type Name } from './draw';

/** Alışkanlık seçme listesi; takvim hepsini birden de gösterebilir. */
export function PickList({ calc, name, now, onPick }: { calc: Calc; name: Name; now?: string | null; onPick: (id: string) => void }) {
  const t = useTheme();
  const rows = calc.habits.map((h) => ({ id: h.id, name: h.name, icon: iconOf(h) }));
  if (name === 'Ay') rows.unshift({ id: '', name: 'Tüm alışkanlıklar', icon: 'bugun' });
  return (
    <Card>
      {rows.map((h, i) => (
        <Tap key={h.id} id={`widget-sec-${i}`} onPress={() => onPick(h.id)} label={h.name} state={{ selected: now === h.id }} style={[{ minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, paddingHorizontal: 16, paddingVertical: 8 }, line(t, !i)]}>
          <Icon name={h.icon} size={24} color={t.acc} />
          <Txt style={{ flex: 1 }} w={now === h.id ? 600 : 400}>{h.name}</Txt>
          {now === h.id && <Icon name="ok" color={t.acc} />}
        </Tap>
      ))}
    </Card>
  );
}

function Screen({ widgetInfo, renderWidget, setResult }: WidgetConfigurationScreenProps) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const calc = useStore((s) => s.calc);
  const name = widgetInfo.widgetName as Name;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setResult('cancel'); return true; });
    return () => sub.remove();
  }, [setResult]);
  const pick = (id: string) => {
    choose(widgetInfo.widgetId, id);
    renderWidget(both(name, calc, id, widgetInfo));
    setResult('ok');
  };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ width: '100%', maxWidth: 620, alignSelf: 'center', padding: 16, paddingTop: inset.top + 24, paddingBottom: inset.bottom + 24, gap: 16 }}>
        <Txt accessibilityRole="header" size={27} w={700} line={33}>{calc.habits.length ? 'Widget neyi göstersin?' : 'Önce bir alışkanlık ekle'}</Txt>
        {calc.habits.length
          ? <PickList calc={calc} name={name} now={chosen(widgetInfo.widgetId)} onPick={pick} />
          : <Txt mut>Uygulamayı açıp ilk alışkanlığını ekle, sonra bu widget'ı yeniden koy.</Txt>}
        <Button title="Vazgeç" kind="plain" onPress={() => setResult('cancel')} id="widget-vazgec" />
      </ScrollView>
    </View>
  );
}

/** Widget eklenirken ya da sonradan değiştirilirken telefonun açtığı ekran. */
export function Setup(props: WidgetConfigurationScreenProps) {
  if (!useAppFonts()) return <View />;
  return (
    <SafeAreaProvider>
      <ThemeProvider><Screen {...props} /></ThemeProvider>
    </SafeAreaProvider>
  );
}
