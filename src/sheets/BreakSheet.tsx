import { useState } from 'react';
import { View } from 'react-native';
import { add, fmtDayOf } from '../core/date';
import type { Break, Day } from '../core/types';
import { addBreak, removeBreak, say } from '../store';
import { Button, Card, Head, line, Tap, Txt } from '../ui/base';
import { Group } from '../ui/Field';
import { Panel } from '../ui/Panel';
import { PickerField } from '../ui/PickerField';
import { useTheme } from '../ui/theme';

export function BreakSheet({ breaks, today }: { breaks: Break[]; today: Day }) {
  const t = useTheme();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(add(today, 6));
  const [min, max] = [add(today, -365), add(today, 365)];
  const rows = breaks.map((m, i) => ({ ...m, i })).sort((a, b) => (a.from < b.from ? 1 : -1));
  /* Son gün ilk günden önce kalmasın diye ilk gün ileri alınınca peşinden gelir. */
  const pickFrom = (d: Day) => { setFrom(d); if (to < d) setTo(d); };
  return (
    <Panel title="Mola ver" sub="Tatilde ya da hastayken yapmadıkların oranını düşürmez.">
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Group title="İlk gün"><PickerField mode="date" label="İlk gün" value={from} min={min} max={max} onChange={pickFrom} /></Group></View>
        <View style={{ flex: 1 }}><Group title="Son gün"><PickerField mode="date" label="Son gün" value={to} min={from} max={max} onChange={setTo} /></Group></View>
      </View>
      <Button title="Mola ver" onPress={() => (to < from ? say('Son gün, ilk günden önce olamaz') : addBreak(from, to))} id="mola-ver" />
      <Txt size={15} mut>Mola sırasında yaptıkların yine sayılır. Haftalık hedefler mola günleri kadar küçülür.</Txt>
      {rows.length > 0 && (
        <View style={{ gap: 8 }}>
          <Head>Molaların</Head>
          <Card>
            {rows.map((m, k) => (
              <View key={m.i} style={[{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingLeft: 16, paddingRight: 8 }, line(t, !k)]}>
                <Txt style={{ flex: 1 }}>{fmtDayOf(m.from, today)}{m.to === m.from ? '' : ` ile ${fmtDayOf(m.to, today)} arası`}</Txt>
                <Tap id={`mola-sil-${k}`} onPress={() => removeBreak(m.i)} label={`${fmtDayOf(m.from, today)} molasını sil`} style={{ paddingHorizontal: 12 }}><Txt w={600} c={t.acc}>Sil</Txt></Tap>
              </View>
            ))}
          </Card>
        </View>
      )}
    </Panel>
  );
}
