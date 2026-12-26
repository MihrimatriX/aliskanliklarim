import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { AppState, BackHandler, Linking, ScrollView, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { syncNow } from './background';
import type { IconName } from './core/icons';
import { clearShown } from './platform/notify';
import { refreshWidget } from './platform/widget';
import { Analysis } from './screens/Analysis';
import { Today } from './screens/Today';
import { Welcome } from './screens/Welcome';
import { Sheets } from './sheets';
import { openLink, setView, tick, useStore, type State } from './store';
import { Icon, Tap, TIGHT, Txt } from './ui/base';
import { useAppFonts } from './ui/fonts';
import { ThemeProvider, useTheme } from './ui/theme';
import { Toast } from './ui/Toast';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const TABS: { view: State['view']; title: string; icon: IconName }[] = [
  { view: 'bugun', title: 'Bugün', icon: 'bugun' },
  { view: 'analiz', title: 'Analiz', icon: 'analiz' },
];

function Page({ children, topOn }: { children: ReactNode; topOn: string }) {
  const inset = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  /* Takvimden başka bir gün seçilince o günün listesi görünsün. */
  const last = useRef(topOn);
  useEffect(() => {
    if (last.current === topOn) return;
    last.current = topOn;
    scroll.current?.scrollTo({ y: 0, animated: true });
  }, [topOn]);
  return (
    <ScrollView ref={scroll} contentContainerStyle={{ width: '100%', maxWidth: 620, alignSelf: 'center', padding: 16, paddingTop: inset.top + 20, paddingBottom: 32, gap: 16 }}>
      {children}
    </ScrollView>
  );
}

function Tabs({ view }: { view: State['view'] }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', justifyContent: 'center', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg, paddingBottom: inset.bottom }}>
      {TABS.map((x) => {
        const on = x.view === view;
        return (
          <Tap key={x.view} id={`sekme-${x.view}`} role="tab" state={{ selected: on }} label={x.title} onPress={() => setView(x.view)} style={{ flex: 1, maxWidth: 310, minHeight: 60, alignItems: 'center', gap: 2 }}>
            <Icon name={x.icon} size={24} color={on ? t.acc : t.mut} />
            <Txt size={14} line={18} w={on ? 600 : 500} c={on ? t.acc : t.mut} maxFontSizeMultiplier={TIGHT}>{x.title}</Txt>
          </Tap>
        );
      })}
    </View>
  );
}

function Shell() {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const view = useStore((s) => s.view);
  const sel = useStore((s) => s.sel);
  const empty = useStore((s) => !s.data.plan.habits.length && !s.demo);
  const covered = useStore((s) => !!s.sheet);

  useEffect(() => void SystemUI.setBackgroundColorAsync(t.bg).catch(() => undefined), [t.bg]);
  useEffect(() => {
    if (view !== 'analiz') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setView('bugun');
      return true;
    });
    return () => sub.remove();
  }, [view]);
  useEffect(() => {
    /* Uygulama öne gelince gün değişmiş olabilir; açık dururken de dakikada bir bakılır. */
    const wake = () => {
      tick();
      clearShown();
      refreshWidget();
      void syncNow();
    };
    wake();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') wake(); });
    const timer = setInterval(tick, 60_000);
    return () => { sub.remove(); clearInterval(timer); };
  }, []);

  useEffect(() => {
    /* Widget'a dokununca o alışkanlığın ayrıntısı açılır. */
    void Linking.getInitialURL().then((url) => url && openLink(url));
    const sub = Linking.addEventListener('url', ({ url }) => openLink(url));
    return () => sub.remove();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style={t.dark || covered ? 'light' : 'dark'} />
      <View style={{ flex: 1 }} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={covered}>
        {empty ? <Welcome /> : (
          <>
            {view === 'bugun'
              ? <Page key="bugun" topOn={sel}><Today /></Page>
              : <Page key="analiz" topOn=""><Analysis /></Page>}
            <Tabs view={view} />
          </>
        )}
        {/* Kaydırılan yazılar saatin altına girmesin. */}
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset.top, backgroundColor: t.bg }} />
      </View>
      <Sheets />
      <Toast />
    </View>
  );
}

export function App() {
  const show = useAppFonts();
  /* Açılış ekranı, ilk sayfa gerçekten çizilince kalksın; hemen kaldırılınca arada boş bir ekran görünüyor. */
  useEffect(() => {
    if (!show) return;
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => SplashScreen.hide()); });
    return () => cancelAnimationFrame(id);
  }, [show]);
  if (!show) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider><Shell /></ThemeProvider>
    </SafeAreaProvider>
  );
}
