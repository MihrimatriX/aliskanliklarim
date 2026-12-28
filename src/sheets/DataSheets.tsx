import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { View } from 'react-native';
import { readBackup, writeBackup } from '../core/backup';
import { fmtDayOf } from '../core/date';
import type { Data } from '../core/types';
import { openFile, saveFile } from '../platform/file';
import { eraseAll, getState, noteBackup, openSheet, restore, say, useStore, type Sheet } from '../store';
import { Button, Card, RowButton, Txt } from '../ui/base';
import { Panel } from '../ui/Panel';

async function toFile() {
  const { data, today } = getState();
  try {
    if (await saveFile(`cetele-${today}.json`, writeBackup(data))) noteBackup('Yedek dosyaya kaydedildi');
  } catch {
    say('Dosya kaydedilemedi. Başka bir klasör seçip yeniden dene.');
  }
}
async function toClipboard() {
  try {
    await Clipboard.setStringAsync(writeBackup(getState().data));
    noteBackup('Kopyalandı. Bir yere yapıştırıp sakla.');
  } catch {
    say('Kopyalanamadı, yedeği dosyaya almayı dene');
  }
}

/** Kayıtların nerede durduğu, yedek alma, geri yükleme ve silme. */
export function DataSheet() {
  const today = useStore((s) => s.today);
  const backedUp = useStore((s) => s.backedUp);
  return (
    <Panel title="Kayıtların" sub="Her şey yalnız bu telefonda durur. Uygulama internete bağlanmaz." back={{ kind: 'settings' }}>
      <Txt>Uygulamayı silersen ya da telefon değiştirirsen kayıtların gider. Ara sıra yedek alıp dosyayı istediğin yerde sakla.</Txt>
      <View style={{ gap: 8 }}>
        <Button title="Dosyaya yedekle" onPress={() => void toFile()} id="dosyaya" />
        <Txt size={15} mut center>{backedUp ? `Son yedek: ${backedUp === today ? 'bugün' : fmtDayOf(backedUp, today)}` : 'Henüz yedek almadın'}</Txt>
      </View>
      <Card>
        <RowButton first title="Yedekten yükle" onPress={() => openSheet({ kind: 'restore' })} id="yedek" />
        <RowButton title="Metin olarak kopyala" onPress={() => void toClipboard()} id="kopyala" />
      </Card>
      <Button title="Her şeyi sil" kind="danger" onPress={() => openSheet({ kind: 'erase' })} id="hepsini-sil" />
    </Panel>
  );
}

export function RestoreSheet({ full }: { full: boolean }) {
  const [found, setFound] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const read = async (from: () => Promise<string | null>, wrong: string) => {
    const text = await from().catch(() => '');
    if (text === null) return;
    const data = readBackup(text);
    setFound(data);
    setError(data ? '' : wrong);
  };
  const back: Sheet | undefined = full ? { kind: 'data' } : undefined;
  return (
    <Panel title="Yedekten yükle" sub="Daha önce kaydettiğin yedek dosyasını seç." back={back}>
      {found ? (
        <>
          <Card pad>
            <Txt w={600}>{found.plan.habits.length} alışkanlık, {Object.keys(found.log).length} günün kaydı</Txt>
            {full && <Txt mut>Şu anki kayıtların yerine geçer.</Txt>}
          </Card>
          <Button title="Yükle" onPress={() => restore(found)} id="yukle" />
        </>
      ) : (
        <View style={{ gap: 8 }}>
          <Button title="Dosya seç" onPress={() => void read(openFile, 'Bu dosya, uygulamanın yedeği değil. Adı cetele ile, eski sürümden kaldıysa aliskanliklarim ile başlayan dosyayı seç.')} id="dosyadan" />
          <Button title="Kopyaladığım metni kullan" kind="soft" onPress={() => void read(() => Clipboard.getStringAsync(), 'Kopyaladığın metin bu uygulamanın yedeği değil. Yedeğin tamamını kopyalayıp yeniden dene.')} id="panodan" />
          {!!error && <Txt accessibilityLiveRegion="polite">{error}</Txt>}
        </View>
      )}
    </Panel>
  );
}

export function EraseSheet() {
  return (
    <Panel title="Her şey silinsin mi?" sub="Alışkanlıkların, bütün işaretlerin, notların ve bilgilerin silinir. Geri alınamaz." back={{ kind: 'data' }}>
      <View style={{ gap: 6 }}>
        <Button title="Vazgeç" onPress={() => openSheet({ kind: 'data' })} id="vazgec" />
        <Button title="Her şeyi sil" kind="danger" onPress={eraseAll} id="sil-onay" />
      </View>
    </Panel>
  );
}
