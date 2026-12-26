import type { ReactElement } from 'react';
import { FlexWidget, ListWidget, OverlapWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { iconXml } from '../core/icons';
import type { MonthCell, Tone, widgetGrid, widgetMonth, widgetOne, widgetRing, widgetWeek } from '../core/widget';
import type { Theme } from '../ui/palette';
import { Box, Message, opens, REGULAR, ringSvg, STRONG, type Size } from './parts';

const GONE = 'Bu alışkanlık silinmiş. Widget\'ı kaldırıp yeniden ekleyebilirsin.';
const toneColor = (t: Theme, x: Tone) => (x < 0 ? undefined : ([t.fill, t.soft, t.mid, t.acc] as const)[x as 0 | 1 | 2 | 3]);

/** Tek alışkanlık: bütün widget bir düğmedir. */
export function OneWidget({ data, t, size }: { data: ReturnType<typeof widgetOne>; t: Theme; size: Size }): ReactElement {
  if (!data) return <Message t={t} text={GONE} />;
  const tall = size.height >= 134;
  const ring = Math.round(Math.max(48, Math.min(size.width - 40, size.height - (tall ? 82 : 46), 120)));
  const done = data.state === 2;
  const state = !data.listed ? data.sub : done ? data.sub || 'Yapıldı' : data.action;
  const press = data.listed && (!done || data.action === 'Yap') ? { clickAction: 'ISARET', clickActionData: { id: data.id } } : opens(data.id);
  return (
    <Box t={t} press={press} label={`${data.name}: ${done ? 'yapıldı' : state}`} style={{ justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8 }}>
      <SvgWidget svg={ringSvg(data.part || (data.state ? 0.5 : 0), t, data.icon)} style={{ width: ring, height: ring }} />
      <TextWidget text={data.name} maxLines={1} truncate="END" style={{ fontSize: 15, fontFamily: STRONG, color: t.ink, marginTop: 6, textAlign: 'center' }} />
      {tall && <TextWidget text={state} maxLines={1} truncate="END" style={{ fontSize: 13, fontFamily: REGULAR, color: done ? t.mut : t.acc, textAlign: 'center' }} />}
    </Box>
  );
}

/** Günün halkası. */
export function RingWidget({ data, t, size }: { data: ReturnType<typeof widgetRing>; t: Theme; size: Size }): ReactElement {
  const side = Math.round(Math.max(64, Math.min(size.width, size.height) - 24));
  return (
    <Box t={t} label={data.label} style={{ justifyContent: 'center', alignItems: 'center' }}>
      <OverlapWidget style={{ width: side, height: side }}>
        <SvgWidget svg={ringSvg(data.part, t)} style={{ width: side, height: side }} />
        <FlexWidget style={{ width: side, height: side, flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <TextWidget text={data.big} maxLines={1} allowFontScaling={false} style={{ fontSize: Math.round(side * (data.big.length > 4 ? 0.2 : 0.25)), fontFamily: STRONG, color: t.ink }} />
          {side > 96 && !!data.small && <TextWidget text={data.small} maxLines={1} allowFontScaling={false} style={{ fontSize: Math.min(15, Math.round(side * 0.1)), fontFamily: REGULAR, color: t.mut }} />}
        </FlexWidget>
      </OverlapWidget>
    </Box>
  );
}

/** Son yedi günün satırı: 0 yapılmadı, 1 biraz, 2 yapıldı, 3 bugün bekliyor, -1 planda yok. */
function weekSvg(cells: number[], t: Theme, step: number) {
  const s = step - 4;
  const box = (x: number, attrs: string) => `<rect x="${x * step + 2.75}" y="2.75" width="${s - 1.5}" height="${s - 1.5}" rx="5" ${attrs}/>`;
  const body = cells.map((c, x) =>
    c === 2 ? box(x, `fill="${t.acc}"`)
    : c === 1 ? box(x, `fill="${t.mid}"`)
    : c === 0 ? box(x, `fill="${t.fill}"`)
    : c === 3 ? box(x, `fill="none" stroke="${t.acc}" stroke-width="1.5"`)
    : `<circle cx="${x * step + step / 2}" cy="${step / 2}" r="1.5" fill="${t.ring}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${7 * step} ${step}">${body}</svg>`;
}
/** Son yedi günün tablosu. */
export function WeekWidget({ data, t, size }: { data: ReturnType<typeof widgetWeek>; t: Theme; size: Size }): ReactElement {
  if (!data.rows.length) return <Message t={t} text={data.empty} />;
  const step = size.width < 290 ? 21 : 24;
  const wide = size.width >= 290;
  return (
    <Box t={t} style={{ paddingTop: 12, paddingBottom: 6 }}>
      <FlexWidget {...opens('')} style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 12, paddingBottom: 4 }}>
        <FlexWidget style={{ flex: 1 }}>
          <TextWidget text={wide ? 'Son 7 gün' : 'Hafta'} maxLines={1} style={{ fontSize: 16, fontFamily: STRONG, color: t.ink }} />
        </FlexWidget>
        {data.days.map((d, i) => (
          <FlexWidget key={i} style={{ width: step, alignItems: 'center', justifyContent: 'center' }}>
            <TextWidget text={d} maxLines={1} allowFontScaling={false} style={{ fontSize: 12, fontFamily: i === 6 ? STRONG : REGULAR, color: i === 6 ? t.ink : t.mut }} />
          </FlexWidget>
        ))}
      </FlexWidget>
      <ListWidget style={{ width: 'match_parent', height: 'match_parent' }}>
        {data.rows.map((r) => (
          <FlexWidget key={r.id} {...opens(r.id)} accessibilityLabel={r.label} style={{ width: 'match_parent', height: 38, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 12 }}>
            {wide && <SvgWidget svg={iconXml(r.icon, t.acc)} style={{ width: 20, height: 20, marginRight: 10 }} />}
            <FlexWidget style={{ flex: 1, paddingRight: 6 }}>
              <TextWidget text={r.name} maxLines={1} truncate="END" style={{ fontSize: 15, fontFamily: REGULAR, color: t.ink }} />
            </FlexWidget>
            <SvgWidget svg={weekSvg(r.cells, t, step)} style={{ width: 7 * step, height: step }} />
          </FlexWidget>
        ))}
      </ListWidget>
    </Box>
  );
}

function Header({ title, sub, t }: { title: string; sub: string; t: Theme }) {
  return (
    <FlexWidget style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center' }}>
      <FlexWidget style={{ flex: 1, paddingRight: 8 }}>
        <TextWidget text={title} maxLines={1} truncate="END" style={{ fontSize: 15, fontFamily: STRONG, color: t.ink }} />
      </FlexWidget>
      {!!sub && <TextWidget text={sub} maxLines={1} style={{ fontSize: 13, fontFamily: REGULAR, color: t.mut }} />}
    </FlexWidget>
  );
}

const HEAD = 30;
/** Bu ayın takvimi. */
export function MonthWidget({ data, t, size }: { data: ReturnType<typeof widgetMonth>; t: Theme; size: Size }): ReactElement {
  if (!data) return <Message t={t} text={GONE} />;
  const w = Math.floor((size.width - 24) / 7);
  const h = Math.floor((size.height - 24 - HEAD - 18) / data.weeks.length);
  const cellW = Math.min(w, Math.round(Math.max(h, 18) * 1.6));
  const cell = (c: MonthCell, i: number) => (
    <FlexWidget key={i} style={{ width: cellW, height: h, padding: 1.5 }}>
      {c && (
        <FlexWidget style={{ width: 'match_parent', height: 'match_parent', borderRadius: 7, justifyContent: 'center', alignItems: 'center', ...(toneColor(t, c.tone) ? { backgroundColor: toneColor(t, c.tone) } : {}), ...(c.today ? { borderWidth: 1.5, borderColor: t.ink } : {}) }}>
          <TextWidget text={String(c.n)} maxLines={1} allowFontScaling={false} style={{ fontSize: Math.max(10, Math.min(15, Math.round(h * 0.48))), fontFamily: c.today ? STRONG : REGULAR, color: c.tone === 3 ? t.on : c.tone < 0 ? t.mut : t.ink }} />
        </FlexWidget>
      )}
    </FlexWidget>
  );
  const narrow = size.width < 220;
  return (
    <Box t={t} press={opens(data.id)} label={`${data.title}, ${data.name}${data.sub ? `, ${data.sub}` : ''}`} style={{ padding: 12, alignItems: 'center' }}>
      <FlexWidget style={{ width: 'match_parent', height: HEAD, paddingHorizontal: 4 }}>
        <Header t={t} title={narrow ? data.name : data.title} sub={narrow ? data.sub : data.id ? data.name.slice(0, 18) + (data.sub ? `, ${data.sub}` : '') : ''} />
      </FlexWidget>
      <FlexWidget style={{ flexDirection: 'row', height: 18 }}>
        {['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((g) => (
          <FlexWidget key={g} style={{ width: cellW, alignItems: 'center' }}>
            <TextWidget text={g} maxLines={1} allowFontScaling={false} style={{ fontSize: 11, fontFamily: REGULAR, color: t.mut }} />
          </FlexWidget>
        ))}
      </FlexWidget>
      {data.weeks.map((week, i) => <FlexWidget key={i} style={{ flexDirection: 'row' }}>{week.map(cell)}</FlexWidget>)}
    </Box>
  );
}

/** Izgaraya kaç hafta sığar; veri buna göre istenir. */
export function gridFit(size: Size) {
  const cell = Math.max(8, Math.min(26, (size.height - 24 - HEAD) / 7));
  return { cell, weeks: Math.max(4, Math.min(53, Math.floor((size.width - 26) / cell))) };
}
/** Bir alışkanlığın haftaları: her sütun bir hafta. */
export function GridWidget({ data, t, size }: { data: ReturnType<typeof widgetGrid>; t: Theme; size: Size }): ReactElement {
  if (!data) return <Message t={t} text={GONE} />;
  const { cell } = gridFit(size);
  const w = data.columns.length * cell;
  const s = (cell - 3).toFixed(1);
  const body = data.columns.map((days, x) => days.map((d, y) => {
    const fill = toneColor(t, d.tone);
    const at = `x="${(x * cell + 1.5).toFixed(1)}" y="${(y * cell + 1.5).toFixed(1)}" width="${s}" height="${s}" rx="${Math.min(4, cell / 4).toFixed(1)}"`;
    return fill || d.today ? `<rect ${at} fill="${fill ?? 'none'}"${d.today ? ` stroke="${t.ink}" stroke-width="1.2"` : ''}/>` : '';
  }).join('')).join('');
  return (
    <Box t={t} press={opens(data.id)} label={`${data.name}, ${data.sub}`} style={{ padding: 12, alignItems: 'center' }}>
      <FlexWidget style={{ width: 'match_parent', height: HEAD, paddingHorizontal: 4 }}>
        <Header t={t} title={data.name} sub={size.width < 210 ? data.sub.replace('Son 30 gün ', '') : data.sub} />
      </FlexWidget>
      <SvgWidget svg={`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(1)} ${(7 * cell).toFixed(1)}">${body}</svg>`} style={{ width: Math.round(w), height: Math.round(7 * cell) }} />
    </Box>
  );
}
