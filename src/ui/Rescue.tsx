import * as Clipboard from 'expo-clipboard';
import { Component, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { writeBackup } from '../core/backup';
import { getState, openSheet, setView } from '../store';
import { Button, Head, Txt } from './base';
import { useTheme } from './theme';

function Broken({ again }: { again: () => void }) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const [note, setNote] = useState('');
  const copy = () =>
    void Clipboard.setStringAsync(writeBackup(getState().data))
      .then(() => setNote('Kopyalandı. Bir yere yapıştırıp sakla.'))
      .catch(() => setNote('Kopyalanamadı.'));
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', width: '100%', maxWidth: 620, alignSelf: 'center', padding: 24, paddingTop: inset.top + 24, paddingBottom: inset.bottom + 24, gap: 12 }}>
        <Head size={23}>Bir şey ters gitti</Head>
        <Txt mut style={{ marginBottom: 12 }}>Kayıtların telefonunda duruyor. Yeniden dene; yine olursa kayıtlarını kopyalayıp sakla, sonra uygulamayı kapatıp aç.</Txt>
        <Button title="Yeniden dene" onPress={again} id="yeniden-dene" />
        <Button title="Kayıtlarımı kopyala" kind="soft" onPress={copy} id="kurtar" />
        {!!note && <Txt mut center accessibilityLiveRegion="polite">{note}</Txt>}
      </ScrollView>
    </View>
  );
}

/** Bir ekran çizilirken hata çıkarsa uygulama kapanmaz, kişi kaydına ulaşabileceği bir ekran görür. */
export class Rescue extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  /** Hatayı açık olan pencere ya da sekme çıkarmış olabilir, o yüzden ilk ekrana dönülür. */
  again = () => {
    openSheet(null);
    setView('bugun');
    this.setState({ broken: false });
  };
  render() {
    return this.state.broken ? <Broken again={this.again} /> : this.props.children;
  }
}
