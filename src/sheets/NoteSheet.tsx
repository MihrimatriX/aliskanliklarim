import { useState } from 'react';
import { View } from 'react-native';
import { fmtDay } from '../core/date';
import type { Day } from '../core/types';
import { setNote } from '../store';
import { Button } from '../ui/base';
import { Input } from '../ui/Field';
import { Panel } from '../ui/Panel';

export function NoteSheet({ day, today, note }: { day: Day; today: Day; note: string }) {
  const [text, setText] = useState(note);
  return (
    <Panel
      title={day === today ? 'Bugünün notu' : `${fmtDay(day)} notu`}
      sub="Bir şey kaçtıysa nedenini tek cümleyle yaz."
      dirty={text !== note}
      footer={
        <View style={{ gap: 6 }}>
          <Button title="Kaydet" onPress={() => setNote(day, text)} id="not-kaydet" />
          {!!note && <Button title="Notu sil" kind="danger" onPress={() => setNote(day, '')} id="not-sil" />}
        </View>
      }
    >
      <Input testID="not-alani" value={text} onChangeText={setText} maxLength={200} multiline autoFocus autoCorrect accessibilityLabel="Not" style={{ minHeight: 104, textAlignVertical: 'top' }} />
    </Panel>
  );
}
