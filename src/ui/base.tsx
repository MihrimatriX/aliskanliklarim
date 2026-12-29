import { memo, type ReactNode } from 'react';
import {
  PixelRatio, Pressable, StyleSheet, Text, View,
  type AccessibilityRole, type AccessibilityState, type StyleProp, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import Svg, { Circle, SvgXml } from 'react-native-svg';
import { iconXml, type IconKey, type IconName } from '../core/icons';
import type { Hex, Theme } from './palette';
import { useTheme } from './theme';

export const FONT = {
  400: 'Figtree_400Regular', 500: 'Figtree_500Medium', 600: 'Figtree_600SemiBold', 700: 'Figtree_700Bold',
} as const;
type Weight = keyof typeof FONT;

/** Dar yerlerdeki yazılar telefonun yazı boyutuyla büyür ama düzeni bozacak kadar değil. */
export const TIGHT = 1.25;

type TxtProps = TextProps & { size?: number; w?: Weight; c?: Hex; mut?: boolean; line?: number; center?: boolean };
export function Txt({ size = 17, w = 400, c, mut, line, center, style, ...rest }: TxtProps) {
  const t = useTheme();
  /* Android 14'ten beri telefonun yazı ayarı büyük yazıyı küçüğünden az büyütür. Satır yüksekliği başlıktan az
     büyüyünce g, ş ve ç'nin altı kesiliyordu; yazı büyütülmüşse başlığın satırını yazı tipinin kendisi belirler. */
  const free = size > 18 && rest.maxFontSizeMultiplier === undefined && PixelRatio.getFontScale() > 1;
  const s: TextStyle = {
    fontFamily: FONT[w], fontSize: size, lineHeight: free ? undefined : line ?? Math.round(size * 1.4),
    color: c ?? (mut ? t.mut : t.ink), ...(center ? { textAlign: 'center' } : {}),
  };
  return <Text maxFontSizeMultiplier={1.5} {...rest} style={[s, style]} />;
}
export const Head = ({ children, size = 19, ...p }: TxtProps) => (
  <Txt accessibilityRole="header" size={size} w={600} line={Math.round(size * 1.25)} {...p}>{children}</Txt>
);

export const Icon = memo(function Icon({ name, size = 22, color, stroke = 2 }: { name: IconKey; size?: number; color: Hex; stroke?: number }) {
  return (
    <SvgXml
      width={size}
      height={size}
      xml={iconXml(name, color, stroke)}
      accessible={false}
      importantForAccessibility="no"
    />
  );
});

type BtnProps = {
  onPress: () => void;
  children: ReactNode;
  label?: string;
  hint?: string;
  role?: AccessibilityRole;
  state?: AccessibilityState;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  id?: string;
};
/** Dokunulan her şeyin ortak hali: en az 44 yükseklik, basınca hafif soluklaşma. */
export function Tap({ onPress, children, label, hint, role = 'button', state, disabled, style, id }: BtnProps) {
  return (
    <Pressable
      testID={id}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled, ...state }}
      style={({ pressed }) => [{ minHeight: 44, justifyContent: 'center' }, style, pressed && { opacity: 0.6 }]}
    >
      {children}
    </Pressable>
  );
}

type ButtonKind = 'main' | 'soft' | 'plain' | 'danger';
export function Button({ title, kind = 'main', style, id, ...p }: Omit<BtnProps, 'children'> & { title: string; kind?: ButtonKind }) {
  const t = useTheme();
  const bg = { main: t.acc, soft: t.fill, plain: undefined, danger: undefined }[kind];
  const ink = { main: t.on, soft: t.ink, plain: t.acc, danger: t.danger }[kind];
  return (
    <Tap id={id} {...p} style={[{ minHeight: 52, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: bg }, style]}>
      <Txt w={600} c={ink} center>{title}</Txt>
    </Tap>
  );
}
export function IconButton({ name, fill, size = 22, style, disabled, ...p }: Omit<BtnProps, 'children'> & { name: IconName; label: string; fill?: boolean; size?: number }) {
  const t = useTheme();
  return (
    <Tap {...p} disabled={disabled} style={[{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', backgroundColor: fill ? t.fill : undefined, opacity: disabled ? 0.3 : 1 }, style]}>
      <Icon name={name} size={size} color={t.mut} />
    </Tap>
  );
}

export const Card = ({ children, pad, style }: { children: ReactNode; pad?: boolean; style?: StyleProp<ViewStyle> }) => {
  const t = useTheme();
  return (
    <View style={[{ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 18 }, pad && { padding: 18, gap: 14 }, style]}>
      {children}
    </View>
  );
};
export const line = (t: Theme, first?: boolean): ViewStyle =>
  first ? {} : { borderTopWidth: StyleSheet.hairlineWidth * 2, borderTopColor: t.line };

/** Bir satırlık düğme: solda yazı, sağda ok ya da açma kapama. */
export function RowButton({ title, first, on, muted, left, ...p }: Omit<BtnProps, 'children'> & { title: string; first?: boolean; on?: boolean; muted?: boolean; left?: IconName }) {
  const t = useTheme();
  const isSwitch = on !== undefined;
  return (
    <Tap
      {...p}
      label={p.label ?? title}
      role={isSwitch ? 'switch' : 'button'}
      state={isSwitch ? { checked: on } : undefined}
      style={[{ minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 12, paddingVertical: 8, paddingLeft: 16, paddingRight: 14 }, line(t, first)]}
    >
      {left && <Icon name={left} color={t.mut} />}
      <Txt style={{ flex: 1 }} mut={muted}>{title}</Txt>
      {isSwitch ? (
        <View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: on ? t.acc : t.ring, alignItems: on ? 'flex-end' : 'flex-start' }}>
          <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: t.bg }} />
        </View>
      ) : !left && <Icon name="r" size={20} color={t.mut} />}
    </Tap>
  );
}

export type Option<T> = { value: T; title: string; label?: string };
/** Yan yana seçenekler; `many` ile birden çoğu seçilebilir. */
export function Segments<T extends string | number>({ options, value, onChange, many, id, size = 16 }: {
  options: Option<T>[]; value: T | T[]; onChange: (v: T) => void; many?: boolean; id?: string; size?: number;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole={many ? undefined : 'radiogroup'}>
      {options.map((o) => {
        const on = Array.isArray(value) ? value.includes(o.value) : value === o.value;
        return (
          <Tap
            key={o.value}
            id={id && `${id}-${o.value}`}
            onPress={() => onChange(o.value)}
            label={o.label ?? o.title}
            role={many ? 'checkbox' : 'radio'}
            state={{ checked: on }}
            style={{ flex: 1, minHeight: 48, borderRadius: 12, padding: 4, backgroundColor: on ? t.acc : t.fill }}
          >
            <Txt size={size} w={500} line={Math.round(size * 1.2)} center c={on ? t.on : t.ink} maxFontSizeMultiplier={TIGHT}>{o.title}</Txt>
          </Tap>
        );
      })}
    </View>
  );
}

const R = 22;
const AROUND = 2 * Math.PI * R;
/** Son 30 günün halkası, ortasında alışkanlığın simgesi. */
export const Ring = memo(function Ring({ rate, icon }: { rate: number; icon: IconKey }) {
  const t = useTheme();
  return (
    <View style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={48} height={48} viewBox="0 0 48 48" style={StyleSheet.absoluteFill}>
        <Circle cx={24} cy={24} r={R} stroke={t.line} strokeWidth={3} fill="none" />
        {rate > 0 && (
          <Circle
            cx={24} cy={24} r={R} stroke={t.acc} strokeWidth={3} fill="none"
            strokeLinecap={rate > 97 ? 'butt' : 'round'}
            strokeDasharray={`${(AROUND * rate) / 100} ${AROUND}`}
            transform="rotate(-90 24 24)"
          />
        )}
      </Svg>
      <Icon name={icon} size={23} color={t.acc} />
    </View>
  );
});

/** Bir günün işareti: yapıldı, biraz, yapılmadı ya da planda yok. */
export function DayMark({ state, missed, size = 19 }: { state: number; missed: boolean; size?: number }) {
  const t = useTheme();
  if (state === 2) return <Icon name="ok" size={size} color={t.acc} />;
  if (state === 1) return <Icon name="az" size={size} color={t.acc} />;
  return missed ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.ring }} /> : null;
}
