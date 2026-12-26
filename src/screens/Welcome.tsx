import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fromPreset, PRESETS } from '../core/presets';
import { goalText } from '../core/text';
import { openSheet, say, start, useStore } from '../store';
import { Button, Card, Icon, line, Tap, Txt } from '../ui/base';
import { Group, Input } from '../ui/Field';
import { useTheme } from '../ui/theme';

/** İlk açılış: hazır alışkanlıklardan seç ya da kendin yaz. */
export function Welcome() {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const today = useStore((s) => s.today);
  const [picked, setPicked] = useState<number[]>([]);
  const [own, setOwn] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [ad, setAd] = useState('');

  const withText = () => (text.trim() ? [...own, text.trim()] : own);
  const add = () => { setOwn(withText()); setText(''); };
  const begin = () => {
    const names = withText();
    if (!picked.length && !names.length) return say('En az birini seç');
    start([
      ...PRESETS.filter((_, i) => picked.includes(i)).map((p) => fromPreset(p, today)),
      ...names.map((name) => fromPreset({ name, cue: '', part: 'gun' }, today)),
    ], ad);
  };
  const row = (key: string, name: string, sub: string, on: boolean, first: boolean, onPress: () => void) => (
    <Tap key={key} id={key} onPress={onPress} role="checkbox" state={{ checked: on }} label={sub ? `${name}, ${sub}` : name} style={[{ minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 14, paddingHorizontal: 16, paddingVertical: 8 }, line(t, first)]}>
      <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: on ? t.acc : t.ring, backgroundColor: on ? t.acc : undefined, alignItems: 'center', justifyContent: 'center' }}>
        {on && <Icon name="ok" size={18} color={t.on} />}
      </View>
      <View style={{ flex: 1 }}>
        <Txt>{name}</Txt>
        {!!sub && <Txt size={15} mut>{sub}</Txt>}
      </View>
    </Tap>
  );
  return (
    <View style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ width: '100%', maxWidth: 620, alignSelf: 'center', padding: 16, paddingTop: inset.top + 24, gap: 16 }}>
        <View>
          <Txt accessibilityRole="header" size={32} w={700} line={38} style={{ letterSpacing: -0.6 }}>Neleri takip edelim?</Txt>
          <Txt mut>Birkaç taneyle başla, sonra değiştirirsin.</Txt>
        </View>
        <Card>
          {PRESETS.map((p, i) => row(`hazir-${i}`, p.name, goalText(p.goal) || p.cue, picked.includes(i), !i, () => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])))}
          {own.map((name, i) => row(`kendi-${i}`, name, '', true, false, () => setOwn(own.filter((_, j) => j !== i))))}
        </Card>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Input testID="baska" value={text} onChangeText={setText} onSubmitEditing={add} submitBehavior="submit" maxLength={40} placeholder="Başka bir şey yaz" accessibilityLabel="Başka bir alışkanlık" returnKeyType="done" style={{ flex: 1, minWidth: 0 }} />
          <Button title="Ekle" kind="soft" onPress={add} id="baska-ekle" />
        </View>
        <Group title="Sana nasıl seslenelim? (isteğe bağlı)">
          <Input testID="adin" value={ad} onChangeText={setAd} maxLength={24} placeholder="Adın" accessibilityLabel="Adın, isteğe bağlı" autoCapitalize="words" returnKeyType="done" />
        </Group>
        <Button title="Yedekten yükle" kind="plain" onPress={() => openSheet({ kind: 'restore' })} id="yedek" />
      </ScrollView>
      <View style={{ width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: inset.bottom + 16 }}>
        <Button title="Başla" onPress={begin} id="basla" />
      </View>
    </View>
  );
}
