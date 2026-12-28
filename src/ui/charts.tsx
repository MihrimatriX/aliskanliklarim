import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type AccessibilityActionEvent, type GestureResponderEvent, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { DAYS_LONG, DAYS_SHORT, dow, fmtDay, fmtDayShort, fmtMonthShort } from '../core/date';
import { slotName, type Cell, grid, hours, trend, week7, weekdays, months } from '../core/stats';
import { Card, Head, TIGHT, Txt } from './base';
import type { Hex } from './palette';
import { useTheme } from './theme';

export function ChartCard({ title, text, small, children }: { title: string; text?: string; small?: boolean; children?: ReactNode }) {
  return (
    <Card pad>
      <View style={{ gap: 2 }}>
        <Head>{title}</Head>
        {!!text && <Txt mut size={small ? 15 : 17}>{text}</Txt>}
      </View>
      {children}
    </Card>
  );
}
const hidden = { importantForAccessibility: 'no-hide-descendants', accessibilityElementsHidden: true } as const;

export function Bar({ rate, soft }: { rate: number; soft?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ height: 8, borderRadius: 4, backgroundColor: t.line, overflow: 'hidden' }} {...hidden}>
      <View style={{ height: 8, borderRadius: 4, width: `${rate}%`, backgroundColor: soft ? t.mid : t.acc }} />
    </View>
  );
}
export function BarRow({ label, value, rate, soft, size = 17 }: { label: string; value: string; rate: number; soft?: boolean; size?: number }) {
  return (
    <View style={{ gap: 5 }} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Txt size={size} style={{ flex: 1, minWidth: 0 }}>{label}</Txt>
        <Txt size={size} w={600}>{value}</Txt>
      </View>
      <Bar rate={rate} soft={soft} />
    </View>
  );
}
export function Legend({ items }: { items: { label: string; color: Hex }[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 6 }}>
      {items.map((x) => (
        <View key={x.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: x.color }} />
          <Txt size={15} mut>{x.label}</Txt>
        </View>
      ))}
    </View>
  );
}

/**
 * Parmakla gezilen grafik alanı: dokunulan yerin sırasını tutar, parmak kalkınca
 * baştaki yere döner. Yukarı aşağı kaydırma sayfaya kalır. Ekran okuyucuda artır/azalt ile gezilir.
 */
function useScrub(count: number, rest: number, nearest: boolean) {
  const [width, setWidth] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const index = at === null || at >= count ? rest : at;
  const clamp = (i: number) => Math.max(0, Math.min(count - 1, i));
  const move = (e: GestureResponderEvent) => {
    const x = e.nativeEvent.locationX / (width || 1);
    setAt(clamp(nearest ? Math.round(x * (count - 1)) : Math.floor(x * count)));
  };
  return {
    index,
    width,
    touched: at !== null,
    props: {
      onLayout: (e: { nativeEvent: { layout: { width: number } } }) => setWidth(e.nativeEvent.layout.width),
      onStartShouldSetResponder: () => true,
      onMoveShouldSetResponder: () => true,
      onResponderGrant: move,
      onResponderMove: move,
      onResponderRelease: () => setAt(null),
      onResponderTerminate: () => setAt(null),
      accessible: true,
      accessibilityRole: 'adjustable' as const,
      accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
      onAccessibilityAction: (e: AccessibilityActionEvent) =>
        setAt(clamp(index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))),
    },
  };
}
function Tip({ at, bold, text }: { at: number; bold: string; text: string }) {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={{ position: 'absolute', bottom: '100%', marginBottom: 4, left: `${at}%`, transform: [{ translateX: `${-at}%` }], backgroundColor: t.ink, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 }}>
      <Txt size={15} c={t.bg} numberOfLines={1} maxFontSizeMultiplier={TIGHT}>
        <Txt size={15} w={600} c={t.bg} maxFontSizeMultiplier={TIGHT}>{bold}</Txt> {text}
      </Txt>
    </View>
  );
}

const H = 150;
export function TrendCard({ data }: { data: NonNullable<ReturnType<typeof trend>> }) {
  const t = useTheme();
  const { points } = data;
  const s = useScrub(points.length, points.length - 1, true);
  const p = points[s.index]!;
  const X = (i: number) => (i / (points.length - 1)) * s.width;
  const Y = (r: number) => ((100 - r) / 100) * H;
  const path = points.map((q, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(q.rate).toFixed(1)}`).join('');
  const at = (s.index / (points.length - 1)) * 100;
  const [a, m, z] = [points[0]!, points[points.length >> 1]!, points.at(-1)!];
  return (
    <ChartCard title="Gidişat" text={`Her nokta, son ${data.window} günün ortalaması`} small>
      <View style={{ paddingTop: 36 }}>
        <View {...s.props} testID="gidisat" accessibilityLabel={`Gidişat çizgisi. ${fmtDay(a.day)} yüzde ${a.rate}, ${fmtDay(z.day)} yüzde ${z.rate}.`} accessibilityValue={{ text: `${fmtDay(p.day)} yüzde ${p.rate}` }} style={{ height: H, marginRight: 44 }}>
          {[100, 50, 0].map((v) => (
            <View key={v} pointerEvents="none" style={{ position: 'absolute', left: 0, right: -44, top: Y(v) }}>
              <View style={{ height: 1, marginRight: 44, backgroundColor: t.line }} />
              <Txt size={13} mut line={18} maxFontSizeMultiplier={1.1} style={{ position: 'absolute', right: 0, top: -9, width: 38 }}>%{v}</Txt>
            </View>
          ))}
          {s.width > 0 && (
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Svg width={s.width} height={H} style={{ overflow: 'visible' }}>
                <Path d={`${path}L${s.width} ${H}L0 ${H}Z`} fill={t.acc} fillOpacity={0.1} />
                <Path d={path} fill="none" stroke={t.acc} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              </Svg>
            </View>
          )}
          <View pointerEvents="none" style={{ position: 'absolute', left: `${at}%`, top: 0, bottom: 0, width: 1, backgroundColor: t.ring }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: `${at}%`, top: Y(p.rate), width: 12, height: 12, marginLeft: -6, marginTop: -6, borderRadius: 6, backgroundColor: t.acc, borderWidth: 2, borderColor: t.card }} />
          <Tip at={at} bold={`%${p.rate}`} text={fmtDay(p.day)} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginRight: 44 }} {...hidden}>
        {[a, m, z].map((q) => <Txt key={q.day} size={13} mut maxFontSizeMultiplier={TIGHT}>{fmtDayShort(q.day)}</Txt>)}
      </View>
    </ChartCard>
  );
}

function Columns({ items, best }: { items: { key: string; label: string; say: string; rate: number | null }[]; best: number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {items.map((x, i) => {
        const on = i === best;
        return (
          <View key={x.key} style={{ flex: 1 }} accessible accessibilityLabel={x.rate === null ? `${x.say}: kayıt yok` : `${x.say}: yüzde ${x.rate}`}>
            <View style={{ height: 122, justifyContent: 'flex-end', alignItems: 'center', gap: 5, borderBottomWidth: 1, borderBottomColor: t.ring }}>
              {x.rate !== null && <Txt size={14} w={on ? 600 : 400} line={18} maxFontSizeMultiplier={TIGHT}>%{x.rate}</Txt>}
              {x.rate !== null && <View style={{ width: 22, height: Math.max(2, x.rate * 0.92), borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: on ? t.acc : t.mid }} />}
            </View>
            <Txt size={14} center w={on ? 600 : 400} mut={!on} style={{ marginTop: 6 }} maxFontSizeMultiplier={TIGHT}>{x.label}</Txt>
          </View>
        );
      })}
    </View>
  );
}
export const WeekdaysCard = ({ data }: { data: NonNullable<ReturnType<typeof weekdays>> }) => (
  <ChartCard title="Haftanın günleri" text={data.text}>
    <Columns best={data.best} items={data.rates.map((rate, i) => ({ key: String(i), label: DAYS_SHORT[i]!, say: DAYS_LONG[i]!, rate }))} />
  </ChartCard>
);
export const MonthsCard = ({ data }: { data: NonNullable<ReturnType<typeof months>> }) => (
  <ChartCard title="Ay ay">
    <Columns best={-1} items={data.map((x) => ({ key: x.month, label: fmtMonthShort(x.month), say: fmtMonthShort(x.month), rate: x.rate }))} />
  </ChartCard>
);

export function HoursCard({ data }: { data: NonNullable<ReturnType<typeof hours>> }) {
  const t = useTheme();
  const max = Math.max(...data.bins, 1);
  const s = useScrub(12, Math.max(0, data.bins.indexOf(max)), false);
  if (data.waiting >= 0)
    return (
      <ChartCard
        title="Günün saatleri"
        text={`Bugünü işaretledikçe saatler birikiyor. Grafik 10 işaretten sonra burada görünecek${data.waiting ? `, şu an ${data.waiting} tane var` : ''}.`}
      />
    );
  return (
    <ChartCard title="Günün saatleri" text={data.text}>
      <View style={{ paddingTop: 38 }}>
        <View {...s.props} testID="saatler" accessibilityLabel="Günün saatlerine göre işaretler" accessibilityValue={{ text: `${slotName(s.index)} ${data.bins[s.index]} işaret` }} style={{ height: 97, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: t.ring }}>
          {data.bins.map((n, i) => (
            <View key={i} pointerEvents="none" style={{ flex: 1, alignItems: 'center' }}>
              <View style={{ width: '80%', maxWidth: 22, height: n ? Math.max(3, (n / max) * 94) : 0, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: i === data.best ? t.acc : t.mid, opacity: s.touched && i !== s.index ? 0.55 : 1 }} />
            </View>
          ))}
          <Tip at={((s.index + 0.5) / 12) * 100} bold={`${data.bins[s.index]} işaret`} text={slotName(s.index)} />
        </View>
        <View style={{ height: 20, marginTop: 6 }} {...hidden}>
          {[6, 12, 18, 24].map((h) => (
            <Txt key={h} size={13} mut center maxFontSizeMultiplier={1.1} style={{ position: 'absolute', left: `${((h - 4) / 24) * 100}%`, width: 48, marginLeft: -24 }}>{String(h).padStart(2, '0')}.00</Txt>
          ))}
        </View>
      </View>
      <Txt size={15} mut>Aynı gün işaretlediklerinin saatine göre</Txt>
    </ChartCard>
  );
}

function useCell() {
  const t = useTheme();
  return (c: Cell) =>
    c === -1 ? {} : c === 3 ? { borderWidth: 2, borderColor: t.ring } : { backgroundColor: [t.line, t.mid, t.acc][c] };
}
const CellLegend = () => {
  const t = useTheme();
  return <Legend items={[{ label: 'Yapıldı', color: t.acc }, { label: 'Biraz', color: t.mid }, { label: 'Yapılmadı', color: t.line }]} />;
};
export function WeekCard({ data }: { data: ReturnType<typeof week7> }) {
  const cell = useCell();
  const gap = useWindowDimensions().width < 350 ? 2 : 5;
  return (
    <ChartCard title="Son 7 gün">
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', gap }} {...hidden}>
          <View style={{ flex: 1 }} />
          {/* Yazı büyütülünce "Cu" kutunun 20'lik enine sığmaz; harflere iki yandan pay var, sütunlar kaymaz. */}
          {data.days.map((d, i) => <Txt key={d} size={14} line={18} center mut={i < 6} w={i < 6 ? 400 : 600} style={{ width: 24, marginHorizontal: -2 }} maxFontSizeMultiplier={1.1}>{DAYS_SHORT[dow(d)]}</Txt>)}
        </View>
        {data.rows.map((r) => (
          <View key={r.habit.id} accessible accessibilityLabel={r.label} style={{ flexDirection: 'row', alignItems: 'center', gap }}>
            <Txt size={16} line={20} numberOfLines={r.habit.name.includes(' ') ? 2 : 1} maxFontSizeMultiplier={1.2} style={{ flex: 1, minWidth: 0, paddingRight: 4 }}>{r.habit.name}</Txt>
            {r.cells.map((c, i) => <View key={i} style={[{ width: 20, height: 20, borderRadius: 6 }, cell(c)]} />)}
          </View>
        ))}
      </View>
      <CellLegend />
    </ChartCard>
  );
}
export function GridCard({ data }: { data: ReturnType<typeof grid> }) {
  const t = useTheme();
  const cell = useCell();
  return (
    <ChartCard title="Son 16 hafta">
      <View accessible accessibilityRole="image" accessibilityLabel="Son 16 haftanın gün gün görünümü" style={{ flexDirection: 'row', gap: 3 }}>
        {data.map((w, i) => (
          <View key={i} style={{ flex: 1, gap: 3 }}>
            <View style={{ height: 20 }}>
              {!!w.label && <Txt size={13} mut line={18} maxFontSizeMultiplier={1.1} style={{ position: 'absolute', width: 40 }}>{fmtMonthShort(w.label)}</Txt>}
            </View>
            {w.cells.map((c, j) => <View key={j} style={[{ aspectRatio: 1, borderRadius: 4 }, c === -1 ? { borderWidth: 1, borderColor: t.line } : cell(c)]} />)}
          </View>
        ))}
      </View>
      <CellLegend />
    </ChartCard>
  );
}
export function FactsCard({ rows }: { rows: { label: string; value: string }[] }) {
  const t = useTheme();
  return (
    <Card style={{ paddingHorizontal: 16, paddingVertical: 4 }}>
      {rows.map((r, i) => (
        <View key={r.label} accessible style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 12, ...(i ? { borderTopWidth: 1, borderTopColor: t.line } : {}) }}>
          <Txt style={{ flexShrink: 1 }}>{r.label}</Txt>
          <Txt w={600} style={{ flexShrink: 1, textAlign: 'right' }}>{r.value}</Txt>
        </View>
      ))}
    </Card>
  );
}
