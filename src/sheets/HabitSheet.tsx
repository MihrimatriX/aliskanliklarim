import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { goalAt, stepFor, targetOf, type Calc } from '../core/calc';
import { add, dayOfMonth, DAYS_SHORT, dow, fmtFull, fmtTime } from '../core/date';
import { facts, grid, months } from '../core/stats';
import { decimal, goalText, lower, partName } from '../core/text';
import type { Day, Habit } from '../core/types';
import { deleteHabit, mark, openSheet, setCount } from '../store';
import { Button, DayMark, IconButton, Segments, Tap, TIGHT, Txt } from '../ui/base';
import { FactsCard, GridCard, MonthsCard } from '../ui/charts';
import { digits, Group, Input } from '../ui/Field';
import { Panel } from '../ui/Panel';
import { useTheme } from '../ui/theme';

function Counter({ calc, h, d }: { calc: Calc; h: Habit; d: Day }) {
  const target = targetOf(h, d);
  const unit = goalAt(h, d)?.u ?? '';
  const count = calc.countOf(h, d);
  const step = stepFor(h, d);
  const [text, setText] = useState(String(count));
  /* Düğmeyle değişince kutu da değişir; silinip boş bırakılan kutu 0 sayılır. */
  useEffect(() => setText((old) => (digits(old) === count ? old : String(count))), [count]);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <IconButton id="azalt" name="eksi" size={24} fill label={`${step} azalt`} disabled={!count} onPress={() => setCount(h, d, Math.max(0, count - step))} style={{ width: 52, height: 52, borderRadius: 14 }} />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Input
          testID="sayi"
          value={text}
          onChangeText={(s) => { const v = s.replace(/\D/g, '').slice(0, 5); setText(v); setCount(h, d, digits(v)); }}
          onBlur={() => setText(String(count))}
          keyboardType="number-pad"
          selectTextOnFocus
          maxLength={5}
          accessibilityLabel={`Kaç ${unit || 'kez'}`}
          style={{ width: 92, textAlign: 'center', fontSize: 20, paddingHorizontal: 6 }}
        />
        <Txt mut style={{ flexShrink: 1 }}>/ {decimal(target, 0)} {unit}</Txt>
      </View>
      <IconButton id="artir" name="arti" size={24} fill label={`${step} ekle`} onPress={() => setCount(h, d, count + step)} style={{ width: 52, height: 52, borderRadius: 14 }} />
    </View>
  );
}

function Week({ calc, h, d, first, onPick }: { calc: Calc; h: Habit; d: Day; first: Day; onPick: (d: Day) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = add(first, i);
        const s = calc.shown(h, x);
        const off = x < h.start && x !== d;
        return (
          <Tap
            key={x}
            id={`hafta-${x}`}
            onPress={() => onPick(x)}
            disabled={off}
            state={{ selected: x === d }}
            label={`${fmtFull(x)}${s === 2 ? ', yapıldı' : s === 1 ? ', biraz yapıldı' : ''}`}
            style={{ flex: 1, height: 82, alignItems: 'center', borderRadius: 14, borderWidth: 2, borderColor: x === d ? t.ink : 'transparent', backgroundColor: t.fill, opacity: off ? 0.4 : 1 }}
          >
            <Txt size={14} line={18} mut maxFontSizeMultiplier={1.1}>{DAYS_SHORT[dow(x)]}</Txt>
            <View style={{ height: 26, justifyContent: 'center' }}><DayMark state={s} missed={x < calc.today && calc.planned(h, x)} size={22} /></View>
            <Txt size={14} line={18} maxFontSizeMultiplier={1.1}>{dayOfMonth(x)}</Txt>
          </Tap>
        );
      })}
    </View>
  );
}

const STATES = [{ value: 0, title: 'Yapmadım' }, { value: 1, title: 'Biraz yaptım' }, { value: 2, title: 'Yaptım' }];

export function HabitSheet({ calc, h, day }: { calc: Calc; h: Habit; day: Day }) {
  const { today } = calc;
  /* Hafta açılıştaki güne göre kurulur, içinde gezerken kaymaz. */
  const [first] = useState(() => add(day < add(today, -6) ? day : today, -6));
  const target = targetOf(h, day);
  const history = useMemo(() => ({ grid: grid(calc, h), months: months(calc, h), facts: facts(calc, h) }), [calc, h]);
  const sub = [h.cue || partName(calc.data.plan, h.part), lower(goalText(goalAt(h, today))), h.rem === undefined ? '' : `hatırlatma ${fmtTime(h.rem)}`].filter(Boolean).join(', ');
  return (
    <Panel title={h.name} sub={sub}>
      {!!h.why && <Txt>{h.why}</Txt>}
      <View style={{ gap: 10 }}>
        <Week calc={calc} h={h} d={day} first={first} onPick={(d) => openSheet({ kind: 'habit', id: h.id, day: d })} />
        <Group title={day === today ? 'Bugün' : fmtFull(day)}>
          {target
            ? <Counter key={day} calc={calc} h={h} d={day} />
            : <Segments id="durum" options={STATES} value={Math.max(0, calc.value(h, day))} onChange={(v) => mark(h, day, v as 0 | 1 | 2)} />}
        </Group>
      </View>
      {history.grid.some((w) => w.cells.some((x) => x > 0)) && <GridCard data={history.grid} />}
      {history.months && <MonthsCard data={history.months} />}
      <FactsCard rows={history.facts} />
      <View style={{ gap: 6 }}>
        <Button title="Düzenle" kind="soft" onPress={() => openSheet({ kind: 'edit', id: h.id })} id="duzenle" />
        <Button title="Sil" kind="danger" onPress={() => deleteHabit(h)} id="sil" />
      </View>
    </Panel>
  );
}
