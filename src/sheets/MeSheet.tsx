import { useState } from 'react';
import { View } from 'react-native';
import { PART_ORDER } from '../core/calc';
import { PART_NAME, partTime } from '../core/text';
import type { Me, Part } from '../core/types';
import { lost, saveMe } from '../store';
import { Button, Txt } from '../ui/base';
import { Group, Input } from '../ui/Field';
import { Panel } from '../ui/Panel';
import { PickerField } from '../ui/PickerField';

/** Kişinin kendi bilgileri: adı, cümlesi ve gününün vakitleri. */
export function MeSheet({ me, draft }: { me: Me; draft?: Me }) {
  const [q, setQ] = useState<Me>(draft ?? me);
  const setPart = (part: Part, patch: { ad?: string; saat?: number }) =>
    setQ((old) => ({ ...old, vakit: { ...old.vakit, [part]: { ...old.vakit?.[part], ...patch } } }));
  return (
    <Panel
      title="Senin bilgilerin"
      sub="Hepsi isteğe bağlı, yalnız bu telefonda durur."
      back={{ kind: 'settings' }}
      dirty={q !== me}
      onLose={() => lost({ kind: 'me', draft: q })}
      footer={<Button title="Kaydet" onPress={() => saveMe(q)} id="ben-kaydet" />}
    >
      <Group title="Adın">
        <Input testID="ben-ad" value={q.ad ?? ''} onChangeText={(ad) => setQ({ ...q, ad })} maxLength={24} placeholder="Sana nasıl seslenelim?" accessibilityLabel="Adın" autoCapitalize="words" returnKeyType="done" />
      </Group>
      <Group title="Kendine bir cümle">
        <Input testID="ben-soz" value={q.soz ?? ''} onChangeText={(soz) => setQ({ ...q, soz: soz.replace(/\n/g, ' ') })} maxLength={80} placeholder="Her sabah görmek istediğin söz" accessibilityLabel="Kendine bir cümle" autoCorrect returnKeyType="done" />
      </Group>
      <Group title="Gününün vakitleri">
        <Txt size={15} mut>Kendi adlarını verebilirsin. Yeni hatırlatmalar bu saatlerle açılır.</Txt>
        {PART_ORDER.map((p) => (
          <View key={p} style={{ flexDirection: 'row', gap: 8 }}>
            <Input testID={`vakit-ad-${p}`} value={q.vakit?.[p]?.ad ?? ''} onChangeText={(ad) => setPart(p, { ad })} maxLength={14} placeholder={PART_NAME[p]} accessibilityLabel={`${PART_NAME[p]} vaktinin adı`} returnKeyType="done" style={{ flex: 1, minWidth: 0 }} />
            <View style={{ width: 104 }}>
              <PickerField mode="time" label={`${PART_NAME[p]} saati`} value={partTime({ me: q }, p)} onChange={(saat) => setPart(p, { saat })} />
            </View>
          </View>
        ))}
      </Group>
    </Panel>
  );
}
