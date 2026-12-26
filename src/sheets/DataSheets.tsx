import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { View } from 'react-native';
import { readBackup } from '../core/backup';
import type { Data } from '../core/types';
import { eraseAll, openSheet, restore, type Sheet } from '../store';
import { Button, Card, Txt } from '../ui/base';
import { Panel } from '../ui/Panel';

export function RestoreSheet({ full }: { full: boolean }) {
  const [found, setFound] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const read = async () => {
    const data = await Clipboard.getStringAsync().then(readBackup, () => null);
    setFound(data);
    setError(data ? '' : 'Panoda bu uygulamanın yedeği yok. Yedeğin tamamını kopyalayıp yeniden dene.');
  };
  const back: Sheet | undefined = full ? { kind: 'settings' } : undefined;
  return (
    <Panel title="Yedekten yükle" sub="Sakladığın yedeğin metnini kopyala, sonra buraya dön." back={back}>
      {found ? (
        <>
          <Card pad>
            <Txt w={600}>{found.plan.habits.length} alışkanlık, {Object.keys(found.log).length} günün kaydı</Txt>
            {full && <Txt mut>Şu anki kayıtların yerine geçer.</Txt>}
          </Card>
          <Button title="Yükle" onPress={() => restore(found)} id="yukle" />
        </>
      ) : (
        <>
          <Button title="Kopyaladığımı kullan" onPress={() => void read()} id="panodan" />
          {!!error && <Txt accessibilityLiveRegion="polite">{error}</Txt>}
        </>
      )}
    </Panel>
  );
}

export function EraseSheet() {
  return (
    <Panel title="Her şey silinsin mi?" sub="Alışkanlıkların, bütün işaretlerin ve notların silinir. Geri alınamaz." back={{ kind: 'settings' }}>
      <View style={{ gap: 6 }}>
        <Button title="Vazgeç" onPress={() => openSheet({ kind: 'settings' })} id="vazgec" />
        <Button title="Her şeyi sil" kind="danger" onPress={eraseAll} id="sil-onay" />
      </View>
    </Panel>
  );
}
