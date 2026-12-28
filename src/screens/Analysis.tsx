import { useMemo } from 'react';
import { useWindowDimensions, View, type ViewStyle } from 'react-native';
import { DAYS_LONG, DAYS_SHORT, fmtFull } from '../core/date';
import { iconOf } from '../core/presets';
import * as S from '../core/stats';
import type { CardName, Range } from '../core/types';
import { openSheet, setRange, showDemo, useStore } from '../store';
import { Button, Card, Head, Icon, IconButton, line, Tap, TIGHT, Txt } from '../ui/base';
import { Bar, BarRow, ChartCard, FactsCard, GridCard, HoursCard, Legend, MonthsCard, TrendCard, WeekCard, WeekdaysCard } from '../ui/charts';
import { useTheme } from '../ui/theme';

const RANGES: [Range, string][] = [[30, '30 gün'], [90, '3 ay'], [365, '1 yıl']];

function Filters({ name, many }: { name: string; many: boolean }) {
  const t = useTheme();
  const range = useStore((s) => s.range);
  const chip = { minHeight: 44, borderRadius: 22, borderWidth: 1.5, paddingHorizontal: 16 } as const;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {RANGES.map(([v, title]) => {
        const on = v === range;
        return (
          <Tap key={v} id={`sure-${v}`} onPress={() => setRange(v)} role="radio" state={{ checked: on }} label={`Son ${title}`} style={{ ...chip, borderColor: on ? t.acc : t.line, backgroundColor: on ? t.acc : undefined }}>
            <Txt size={16} w={500} c={on ? t.on : t.ink} maxFontSizeMultiplier={TIGHT}>{title}</Txt>
          </Tap>
        );
      })}
      {many && (
        <Tap id="suzgec" onPress={() => openSheet({ kind: 'filter' })} label={`${name}, değiştir`} style={{ ...chip, borderColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%', paddingRight: 12 }}>
          <Txt size={16} w={500} numberOfLines={1} style={{ flexShrink: 1 }} maxFontSizeMultiplier={TIGHT}>{name}</Txt>
          <Icon name="asagi" size={18} color={t.mut} />
        </Tap>
      )}
    </View>
  );
}

function OverviewCard({ data }: { data: NonNullable<ReturnType<typeof S.overview>> }) {
  const t = useTheme();
  const tone = [t.acc, t.mid, t.line];
  const parts = data.parts.filter((p) => p.count);
  return (
    <ChartCard title="Genel durum">
      <View>
        <Txt size={60} w={700} line={64} style={{ letterSpacing: -1.8 }} maxFontSizeMultiplier={1.2}>%{data.rate}</Txt>
        <Txt style={{ marginTop: 6 }}>{data.text}</Txt>
        {!!data.compare && <Txt mut>{data.compare}</Txt>}
        {data.breaks > 0 && <Txt mut>{data.breaks} mola günü oranını düşürmedi</Txt>}
      </View>
      <View style={{ flexDirection: 'row', gap: 2, height: 12, borderRadius: 6, overflow: 'hidden' }} importantForAccessibility="no" accessible={false}>
        {parts.map((p) => <View key={p.tone} style={{ flex: p.count, backgroundColor: tone[p.tone] }} />)}
      </View>
      <Legend items={parts.map((p) => ({ label: p.label, color: tone[p.tone]! }))} />
    </ChartCard>
  );
}

function RankingCard({ data, demo }: { data: NonNullable<ReturnType<typeof S.ranking>>; demo: boolean }) {
  const t = useTheme();
  const today = useStore((s) => s.today);
  return (
    <Card>
      <View style={{ padding: 18, paddingBottom: 8, gap: 2 }}>
        <Head>Alışkanlıkların</Head>
        {!!data.text && <Txt mut>{data.text}</Txt>}
      </View>
      {data.rows.map(({ habit: h, rate, delta }, i) => (
        <Tap
          key={h.id}
          id={`oran-${h.id}`}
          disabled={demo}
          onPress={() => openSheet({ kind: 'habit', id: h.id, day: today })}
          label={`${h.name}, ${rate === null ? 'henüz yok' : `yüzde ${rate}`}${delta ? `, ${Math.abs(delta)} puan ${delta > 0 ? 'yükseldi' : 'düştü'}` : ''}`}
          style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 10, paddingVertical: 13, paddingLeft: 18, paddingRight: 14 }, line(t, !i)]}
        >
          <Icon name={iconOf(h)} size={24} color={t.acc} />
          <View style={{ flex: 1, gap: 7 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Txt numberOfLines={2} style={{ flex: 1, minWidth: 0 }}>{h.name}</Txt>
              {!!delta && <Txt size={14} mut>{delta > 0 ? '+' : '−'}{Math.abs(delta)}</Txt>}
              <Txt w={600}>{rate === null ? 'henüz yok' : `%${rate}`}</Txt>
            </View>
            <Bar rate={rate ?? 0} />
          </View>
          {!demo && <Icon name="r" size={18} color={t.mut} />}
        </Tap>
      ))}
    </Card>
  );
}

function MatrixCard({ data }: { data: NonNullable<ReturnType<typeof S.matrix>> }) {
  const t = useTheme();
  // Kutuların yanında ada yer kalmayınca sözcükler ortadan bölünür; o zaman ad kutuların üstüne geçer.
  const { width, fontScale } = useWindowDimensions();
  const stack = width / Math.min(Math.max(fontScale, 1), TIGHT) < 380;
  const cell: ViewStyle = stack ? { flex: 1 } : { width: 28 };
  const tone = (p: number) => (p < 40 ? t.fill : p < 60 ? t.soft : p < 80 ? t.mid : t.acc);
  return (
    <ChartCard title="Hangi gün hangisi" text={data.text}>
      <View style={{ gap: 3 }}>
        <View style={{ flexDirection: 'row', gap: 3 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {!stack && <View style={{ flex: 1 }} />}
          {DAYS_SHORT.map((g) => <Txt key={g} size={13} mut center style={cell} maxFontSizeMultiplier={1.1}>{g}</Txt>)}
        </View>
        {data.rows.map((r) => (
          <View
            key={r.habit.id}
            accessible
            accessibilityLabel={`${r.habit.name}: ${r.rates.map((p, i) => (p === null ? '' : `${DAYS_LONG[i]} yüzde ${p}`)).filter(Boolean).join(', ')}`}
            style={{ flexDirection: 'row', flexWrap: stack ? 'wrap' : 'nowrap', alignItems: 'center', gap: 3 }}
          >
            <Txt size={15} line={18} style={stack ? { width: '100%', paddingTop: 6 } : { flex: 1, minWidth: 0, paddingRight: 4 }} numberOfLines={2} maxFontSizeMultiplier={TIGHT}>{r.habit.name}</Txt>
            {r.rates.map((p, i) => (
              <View key={i} style={{ ...cell, height: 32, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: p === null ? undefined : tone(p) }}>
                {p !== null && <Txt size={13} line={17} c={p >= 80 ? t.on : t.ink} maxFontSizeMultiplier={1.1}>{p}</Txt>}
              </View>
            ))}
          </View>
        ))}
      </View>
      <Txt size={15} mut>Sayılar o gün yapılma yüzdesi{data.someWeekly ? '. Haftalık hedefi olanlar burada yok.' : ''}</Txt>
    </ChartCard>
  );
}

function TogetherCard({ data }: { data: NonNullable<ReturnType<typeof S.together>> }) {
  const t = useTheme();
  return (
    <ChartCard title="Birlikte gidenler" text={data.text}>
      {data.pairs.map((p, i) => (
        <View key={p.a.id + p.b.id} style={[{ gap: 8 }, i > 0 && { borderTopWidth: 1, borderTopColor: t.line, paddingTop: 14 }]}>
          <Txt w={600}>{p.b.name}</Txt>
          <BarRow size={15} label={`${p.a.name} olan gün`} value={`%${p.with}`} rate={p.with} />
          <BarRow size={15} label="Olmayan gün" value={`%${p.without}`} rate={p.without} soft />
        </View>
      ))}
      {data.pairs.length > 0 && <Txt size={15} mut>Birlikte görülüyorlar, biri ötekinin nedeni olmayabilir.</Txt>}
    </ChartCard>
  );
}

function NotesCard({ data }: { data: NonNullable<ReturnType<typeof S.notes>> }) {
  return (
    <ChartCard title="Notların" text={data.more ? 'Son 10 not' : undefined}>
      {data.rows.map((n) => (
        <View key={n.day} accessible>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <Txt size={15} mut style={{ flexShrink: 1 }}>{fmtFull(n.day)}</Txt>
            <Txt size={15} mut>{n.state}</Txt>
          </View>
          <Txt>{n.text}</Txt>
        </View>
      ))}
    </ChartCard>
  );
}

export function Analysis() {
  const own = useStore((s) => s.calc);
  const demo = useStore((s) => s.demo);
  const range = useStore((s) => s.range);
  const only = useStore((s) => s.only);
  const calc = demo ?? own;
  const { gizli } = own.data.plan.look;

  const v = useMemo(() => {
    const s = S.scope(calc, range, only);
    const few = s.age < 14 && !demo;
    const on = (k: CardName) => !gizli.includes(k);
    const { one, hs } = s;
    const wide = s.age >= 14;
    return {
      one, few, empty: !hs.length,
      overview: S.overview(calc, s),
      grid: on('hafta') && one ? S.grid(calc, one) : null,
      week: on('hafta') && !one && hs.length ? S.week7(calc, hs) : null,
      trend: on('gidis') ? S.trend(calc, s) : null,
      weekdays: on('gunler') ? S.weekdays(calc, s) : null,
      hours: on('saatler') ? S.hours(calc, s) : null,
      months: one ? S.months(calc, one) : null,
      facts: one ? S.facts(calc, one) : null,
      ranking: on('liste') ? S.ranking(calc, s) : null,
      matrix: wide && on('esles') ? S.matrix(calc, s) : null,
      comeback: wide && on('donus') ? S.comeback(calc, s) : null,
      regularity: wide && on('duzen') ? S.regularity(calc, s) : null,
      together: wide && on('birlikte') ? S.together(calc, s) : null,
      notes: !one && on('notlar') ? S.notes(calc, s.from) : null,
    };
  }, [calc, range, only, demo, gizli]);
  const closer = v.matrix || v.comeback || v.regularity || v.together || v.notes;

  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Txt mut>{demo ? 'Örnek veri görüyorsun' : `Son ${RANGES.find((r) => r[0] === range)![1]}`}</Txt>
          <Txt accessibilityRole="header" size={36} w={700} line={42} style={{ letterSpacing: -0.7 }}>Analiz</Txt>
        </View>
        <IconButton name="set" size={24} label="Kişiselleştir ve ayarlar" onPress={() => openSheet({ kind: 'settings' })} id="ayarlar" />
      </View>
      <Filters name={v.one?.name ?? 'Tüm alışkanlıklar'} many={calc.habits.length > 1} />
      {demo && <Button title="Kendi verime dön" kind="soft" onPress={() => showDemo(false)} id="ornek-kapat" />}
      {v.few && (
        <Card pad>
          <Txt>
            {v.one && calc.habits.length > 1
              ? 'Bu alışkanlık yeni, grafikleri işaretledikçe dolacak.'
              : v.empty ? 'Alışkanlık ekleyince grafiklerin burada görünecek.'
              : 'Grafikler sen işaretledikçe dolacak. Gidişat on gün, günlerin karşılaştırması iki hafta sonra görünür.'}
          </Txt>
          {!v.one && <Button title="Örnek grafikleri gör" kind="plain" onPress={() => showDemo(true)} id="ornek" />}
        </Card>
      )}
      {v.overview && <OverviewCard data={v.overview} />}
      {v.grid && <GridCard data={v.grid} />}
      {v.week && <WeekCard data={v.week} />}
      {v.trend && <TrendCard key={`${range}${only}`} data={v.trend} />}
      {v.weekdays && <WeekdaysCard data={v.weekdays} />}
      {v.hours && <HoursCard data={v.hours} />}
      {v.months && <MonthsCard data={v.months} />}
      {v.facts && <FactsCard rows={v.facts} />}
      {v.ranking && <RankingCard data={v.ranking} demo={!!demo} />}
      {closer && <Txt accessibilityRole="header" size={24} w={700} line={30} style={{ marginTop: 12, marginBottom: -4 }}>Daha yakından</Txt>}
      {v.matrix && <MatrixCard data={v.matrix} />}
      {v.comeback && (
        <ChartCard title="Kaçırınca ne oluyor" text={v.comeback.text}>
          {v.comeback.rows.map((r, i) => <BarRow key={r.label} label={r.label} value={`%${r.rate}`} rate={r.rate} soft={i > 0} />)}
        </ChartCard>
      )}
      {v.regularity && (
        <ChartCard title="Saat düzenin" text={v.regularity.text}>
          {v.regularity.rows.map((r) => <BarRow key={r.habit.id} label={r.habit.name} value={r.label} rate={r.width} />)}
          <Txt size={15} mut>İşaretlerinin yarısı bu saatler arasında. Çizgi kısaldıkça saatin daha düzenli.</Txt>
        </ChartCard>
      )}
      {v.together && <TogetherCard data={v.together} />}
      {v.notes && <NotesCard data={v.notes} />}
    </>
  );
}
