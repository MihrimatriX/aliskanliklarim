import { memo } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { goalAt, PART_ORDER, stepFor, targetOf, type Calc } from '../core/calc';
import { add, dayOfMonth, DAYS_LONG, DAYS_SHORT, dow, fmtDayOf, fmtFull, fmtMonth, monthDays, monthOf, shiftMonth } from '../core/date';
import { iconOf } from '../core/presets';
import { greeting, partName, rowText } from '../core/text';
import type { Day, Habit } from '../core/types';
import { endBreak, go, mark, openSheet, setCount, setMonth, useStore } from '../store';
import { Button, Card, DayMark, Head, Icon, IconButton, line, Ring, RowButton, Tap, TIGHT, Txt } from '../ui/base';
import { useTheme } from '../ui/theme';

/** Yap düğmesi. Sayılı hedefte her dokunuşta dolar, dolunca ayrıntıyı açar. */
function DoButton({ calc, h, d, width }: { calc: Calc; h: Habit; d: Day; width: number }) {
  const t = useTheme();
  const v = calc.value(h, d);
  const target = targetOf(h, d);
  const unit = goalAt(h, d)?.u ?? '';
  const count = calc.countOf(h, d);
  const counting = target > 0 && v < 1;
  const text = `${count}/${target}`;
  const step = stepFor(h, d);
  const press = () => {
    if (!target) mark(h, d, v > 0 ? 0 : 2);
    else if (v > 0) openSheet({ kind: 'habit', id: h.id, day: d });
    else setCount(h, d, count + step);
  };
  const label = counting
    ? `${h.name}: ${count} / ${target} ${unit}, ${step} ekle`
    : target ? `${h.name}: hedef tamam, ${count} ${unit}, düzelt` : `${h.name}: ${v === 1 ? 'biraz yapıldı' : 'yaptım'}`;
  const bg = v === 2 ? t.acc : v === 1 ? t.soft : undefined;
  return (
    <Tap id={`yap-${h.id}`} onPress={press} label={label} role={target ? 'button' : 'checkbox'} state={target ? undefined : { checked: v === 1 ? 'mixed' : v > 0 }} style={{ width }}>
      <View style={{ height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: counting ? t.mid : (bg ?? t.ring), backgroundColor: bg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {counting && <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, (count / target) * 100)}%`, backgroundColor: t.soft }} />}
        {v === 2
          ? <Icon name="ok" size={21} color={t.on} />
          : <Txt size={15} w={600} line={20} maxFontSizeMultiplier={TIGHT} c={counting || v === 1 ? t.ink : t.acc} style={counting && { fontVariant: ['tabular-nums'] }}>
              {counting ? (text.length < 6 ? text : `%${Math.floor((count / target) * 100)}`) : v === 1 ? 'Biraz' : 'Yap'}
            </Txt>}
      </View>
    </Tap>
  );
}

function Row({ calc, h, d, past, pill }: { calc: Calc; h: Habit; d: Day; past: Day[]; pill: number }) {
  const t = useTheme();
  const rate = calc.rate(h);
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 8 }, line(t)]}>
      <Pressable
        testID={`ac-${h.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${h.name}, ${rowText(calc, h, d)}, son 30 gün yüzde ${rate}`}
        accessibilityHint="Ayrıntıları açar"
        onPress={() => openSheet({ kind: 'habit', id: h.id, day: d })}
        style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 76, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}
      >
        <Ring rate={rate} icon={iconOf(h)} />
        <View style={{ flex: 1 }}>
          <Txt w={500} line={21} maxFontSizeMultiplier={1.4}>{h.name}</Txt>
          <Txt size={14} mut line={19} numberOfLines={2} maxFontSizeMultiplier={1.4}>{rowText(calc, h, d)}</Txt>
        </View>
        {past.length > 0 && (
          <View style={{ flexDirection: 'row' }}>
            {past.map((x) => (
              <Pressable key={x} testID={`gun-${h.id}-${x}`} accessible={false} onPress={() => openSheet({ kind: 'habit', id: h.id, day: x })} style={{ width: 22, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <DayMark state={calc.shown(h, x)} missed={x < calc.today && calc.planned(h, x)} />
              </Pressable>
            ))}
          </View>
        )}
      </Pressable>
      <DoButton calc={calc} h={h} d={d} width={pill} />
    </View>
  );
}

const Calendar = memo(function Calendar({ calc, month, sel }: { calc: Calc; month: string; sel: Day }) {
  const t = useTheme();
  const { today } = calc;
  const days = monthDays(month);
  const cells: (Day | null)[] = [...Array<null>(dow(days[0]!)).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  const first = monthOf(calc.firstDay(calc.data.plan.habits));
  const tone = [t.fill, t.soft, t.mid, t.acc] as const;
  const breaks = days.some(calc.inBreak);
  return (
    <Card style={{ padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton name="l" label="Önceki ay" disabled={month <= first} onPress={() => setMonth(shiftMonth(month, -1))} id="onceki-ay" />
        <Head>{fmtMonth(month)}</Head>
        <IconButton name="r" label="Sonraki ay" disabled={month >= monthOf(today)} onPress={() => setMonth(shiftMonth(month, 1))} id="sonraki-ay" />
      </View>
      <View style={{ gap: 4, marginTop: 4 }}>
        <View style={{ flexDirection: 'row', gap: 4 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {DAYS_SHORT.map((g) => <Txt key={g} size={14} mut center style={{ flex: 1 }} maxFontSizeMultiplier={TIGHT}>{g}</Txt>)}
        </View>
        {Array.from({ length: cells.length / 7 }, (_, w) => (
          <View key={w} style={{ flexDirection: 'row', gap: 4 }}>
            {cells.slice(w * 7, w * 7 + 7).map((d, i) => {
              if (!d) return <View key={i} style={{ flex: 1 }} />;
              const l = calc.heat(d);
              const future = d > today;
              const pause = calc.inBreak(d);
              const [k, n] = future ? [0, 0] : calc.dayStat(d);
              const say = [fmtFull(d), n ? (k === n ? 'hepsi yapıldı' : `${n} planın ${k} tanesi yapıldı`) : '', pause ? 'mola' : ''].filter(Boolean).join(', ');
              return (
                <Tap
                  key={d}
                  id={`takvim-${d}`}
                  onPress={() => go(d)}
                  disabled={future}
                  label={say}
                  state={{ selected: d === sel }}
                  style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 2, borderColor: d === sel ? t.ink : 'transparent', padding: 2 }}
                >
                  <View style={{ flex: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: future || (pause && !l) ? undefined : tone[l], ...(pause && !l ? { borderWidth: 1.5, borderStyle: 'dashed' as const, borderColor: t.ring } : {}) }}>
                    <Txt size={15} line={20} w={d === sel ? 700 : 400} c={future ? t.mut : l === 3 ? t.on : t.ink} maxFontSizeMultiplier={TIGHT}>{dayOfMonth(d)}</Txt>
                  </View>
                </Tap>
              );
            })}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 5, marginTop: 12 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Txt size={15} mut>Hiç</Txt>
        {tone.map((c) => <View key={c} style={{ width: 16, height: 16, borderRadius: 5, backgroundColor: c }} />)}
        <Txt size={15} mut>Hepsi</Txt>
        {breaks && <View style={{ width: 16, height: 16, borderRadius: 5, borderWidth: 1.5, borderStyle: 'dashed', borderColor: t.ring, marginLeft: 10 }} />}
        {breaks && <Txt size={15} mut>Mola</Txt>}
      </View>
    </Card>
  );
});

export function Today() {
  const t = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const calc = useStore((s) => s.calc);
  const sel = useStore((s) => s.sel);
  const month = useStore((s) => s.month);
  const { today, habits, data } = calc;
  const hour = useStore((s) => s.hour);
  const { look: { tik, bolum }, me } = data.plan;
  const list = habits.filter((h) => calc.listed(h, sel));
  const isToday = sel === today;
  const yesterday = sel === add(today, -1);
  const title = isToday ? (me?.ad ? `${greeting(hour)} ${me.ad}` : 'Bugün') : yesterday ? 'Dün' : DAYS_LONG[dow(sel)]!;
  const pause = calc.inBreak(sel);
  const [done, total] = calc.dayStat(sel);
  /* Yazı büyüdükçe önceki günler azalır, alışkanlığın adı bölünmez. */
  const room = width / Math.max(1, fontScale);
  const fit = !tik || room < 300 ? 0 : room < 350 ? 2 : room < 375 ? 3 : room < 600 ? 4 : 6;
  const past = [6, 5, 4, 3, 2, 1].slice(6 - fit).map((i) => add(sel, -i));
  const pill = width < 600 ? 68 : 84;
  const note = calc.noteOf(sel);
  const long = title.length > 17;
  const groups = bolum ? PART_ORDER.map((p) => ({ title: partName(data.plan, p), rows: list.filter((h) => h.part === p) })).filter((g) => g.rows.length) : [{ title: '', rows: list }];
  const last = data.plan.mola.filter((m) => sel >= m.from && sel <= m.to).map((m) => m.to).sort().at(-1);

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Txt mut>{isToday || yesterday ? fmtFull(sel) : fmtDayOf(sel, today)}</Txt>
          <Txt accessibilityRole="header" size={long ? 27 : 36} w={700} line={long ? 33 : 42} style={{ letterSpacing: long ? -0.4 : -0.7 }}>{title}</Txt>
          {isToday && !!me?.soz && <Txt mut style={{ marginTop: 4 }}>{me.soz}</Txt>}
        </View>
        <IconButton name="set" size={24} label="Kişiselleştir ve ayarlar" onPress={() => openSheet({ kind: 'settings' })} id="ayarlar" />
      </View>

      {pause && (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 16, paddingRight: 12 }}>
          <View style={{ flex: 1 }}>
            <Txt w={600}>{isToday ? 'Moladasın' : 'Mola günü'}</Txt>
            <Txt size={15} mut>{isToday && last ? `Son gün ${fmtDayOf(last, today)}. ` : ''}Yapmadıkların oranını düşürmez.</Txt>
          </View>
          {isToday && <Button title="Bitir" kind="soft" onPress={endBreak} style={{ minHeight: 44 }} id="mola-bitir" />}
        </Card>
      )}

      {list.length ? (
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6 }}>
            <Txt size={14} mut style={{ flex: 1 }} maxFontSizeMultiplier={TIGHT}>{pause ? `${done} yapıldı` : `${done} / ${total} tamam`}</Txt>
            <View style={{ flexDirection: 'row' }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              {past.map((d) => <Txt key={d} size={14} mut center style={{ width: 22 }} maxFontSizeMultiplier={1.1}>{DAYS_SHORT[dow(d)]}</Txt>)}
            </View>
            <Txt size={14} mut center style={{ width: pill }} maxFontSizeMultiplier={TIGHT}>{isToday ? 'Bugün' : DAYS_SHORT[dow(sel)]}</Txt>
          </View>
          {groups.map((g, i) => (
            <View key={g.title}>
              {!!g.title && <Txt accessibilityRole="header" size={16} w={600} style={{ paddingTop: i ? 20 : 6, paddingBottom: 6 }}>{g.title}</Txt>}
              {g.rows.map((h) => <Row key={h.id} calc={calc} h={h} d={sel} past={past} pill={pill} />)}
            </View>
          ))}
        </View>
      ) : (
        <Card pad><Txt mut>{habits.length ? 'Bu gün için bir şey yok.' : 'Listen boş. İlk alışkanlığını ekle.'}</Txt></Card>
      )}

      <Card>
        <RowButton first left="kalem" title={note || (isToday ? 'Bugün için not yaz' : 'Bu gün için not yaz')} muted={!note} onPress={() => openSheet({ kind: 'note' })} id="not" />
      </Card>
      {!isToday && <Button title="Bugüne dön" kind="soft" onPress={() => go(today)} id="bugune-don" />}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button title="Alışkanlık ekle" kind="plain" style={{ flex: 1.4 }} onPress={() => openSheet({ kind: 'edit' })} id="ekle" />
        <Button title="Mola ver" kind="plain" style={{ flex: 1 }} onPress={() => openSheet({ kind: 'break' })} id="mola" />
      </View>
      <Calendar calc={calc} month={month} sel={sel} />
    </>
  );
}
