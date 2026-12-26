import type { ReactElement, ReactNode } from 'react';
import { PixelRatio } from 'react-native';
import { FlexWidget, ListWidget, TextWidget, type FlexWidgetStyle } from 'react-native-android-widget';
import { iconBody, type IconKey } from '../core/icons';
import type { Theme } from '../ui/palette';

export const REGULAR = 'Figtree_400Regular';
export const STRONG = 'Figtree_600SemiBold';
/** Widget'ın telefondaki ölçüsü (dp). */
export type Size = { width: number; height: number };

/** Dokununca uygulamada o alışkanlığın ayrıntısını, alışkanlık yoksa yalnız uygulamayı açar. */
export const opens = (id: string) =>
  id ? { clickAction: 'OPEN_URI', clickActionData: { uri: `aliskanliklarim://a/${id}` } } : { clickAction: 'OPEN_APP' };

type Press = { clickAction?: string; clickActionData?: Record<string, unknown> };
export const Box = ({ t, label, children, style, press }: { t: Theme; label?: string; children: ReactNode; style?: FlexWidgetStyle; press?: Press }) => (
  <FlexWidget {...(press ?? opens(''))} accessibilityLabel={label} style={{ width: 'match_parent', height: 'match_parent', flexDirection: 'column', backgroundColor: t.card, borderRadius: 22, ...style }}>
    {children}
  </FlexWidget>
);
/**
 * Satırlar sığıyorsa düz çizilir, yalnız sığmayınca kaydırılan liste olur. Listeyi ana ekran
 * uygulaması ayrı bir servisten okur ve kimi zaman boş gösterir; düz çizimde böyle bir ara adım yok.
 */
export function Rows({ children, row, head, height }: { children: ReactElement[]; row: number; head: number; height: number }) {
  const room = height - head * Math.max(1, PixelRatio.getFontScale());
  const Holder = children.length * row <= room ? FlexWidget : ListWidget;
  return <Holder style={{ width: 'match_parent', height: 'match_parent' }}>{children}</Holder>;
}
/** Gösterecek bir şey yokken ya da seçilen alışkanlık silinince. */
export const Message = ({ t, text }: { t: Theme; text: string }) => (
  <Box t={t} label={text} style={{ justifyContent: 'center', alignItems: 'center', padding: 14 }}>
    <TextWidget text={text} maxLines={5} truncate="END" style={{ fontSize: 14, fontFamily: REGULAR, color: t.mut, textAlign: 'center' }} />
  </Box>
);

/**
 * Kare olmayan çizim. Android tarafı ölçüsü yazılmamış SVG'yi 512'lik bir kareye çizip küçültüyor,
 * o yüzden ölçü her zaman yazılır; dört kat büyük olması kenarları keskin tutar.
 */
export const drawing = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * 4)}" height="${Math.round(h * 4)}" viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}">${body}</svg>`;

const R = 44;
/** 96 birimlik karede ilerleme halkası; ortasına simge konabilir. */
export function ringSvg(part: number, t: Theme, icon?: IconKey) {
  const p = Math.max(0, Math.min(1, part));
  const full = p > 0.999;
  const a = 2 * Math.PI * p;
  const arc = `M48 ${48 - R}A${R} ${R} 0 ${p > 0.5 ? 1 : 0} 1 ${(48 + R * Math.sin(a)).toFixed(2)} ${(48 - R * Math.cos(a)).toFixed(2)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="48" r="${R}" fill="${full && icon ? t.acc : 'none'}" stroke="${full ? t.acc : t.line}" stroke-width="7"/>${
    p > 0 && !full ? `<path d="${arc}" fill="none" stroke="${t.acc}" stroke-width="7" stroke-linecap="round"/>` : ''
  }${icon ? `<g transform="translate(24 24) scale(2)">${iconBody(full ? 'ok' : icon, full ? t.on : t.acc)}</g>` : ''}</svg>`;
}
