import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { IconName } from '../core/icons';
import { Icon, TIGHT, Txt } from './base';
import type { Hex } from './palette';
import { useTheme } from './theme';

const ITEM = 48;
const PAD = 6;
const EDGE = 1;
const HEIGHT = ITEM + 2 * (PAD + EDGE);
const FADE = 28;

/** Hareketle gezinmede çizginin, tuşlu gezinmede tuşların üstünde durur. */
const lift = (bottom: number) => Math.max(16, bottom + 8);
/** Yüzen çubuğun üst kenarının ekranın altına uzaklığı; içerik ve bildirimler bunun üstünde biter. */
export const navSpace = (bottom: number) => lift(bottom) + HEIGHT;

function Face({ icon, title, color }: { icon: IconName; title: string; color: Hex }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <Icon name={icon} size={22} color={color} />
      <Txt size={15} line={20} w={600} c={color} numberOfLines={1} maxFontSizeMultiplier={TIGHT}>{title}</Txt>
    </View>
  );
}

type Item<T> = { view: T; title: string; icon: IconName };
/** İçeriğin üstünde yüzen gezinme çubuğu. Açık sekmeye yeniden dokunmak `onAgain` çalıştırır. */
export function NavBar<T extends string>({ items, value, onChange, onAgain }: {
  items: Item<T>[]; value: T; onChange: (v: T) => void; onAgain: () => void;
}) {
  const t = useTheme();
  const inset = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const at = items.findIndex((x) => x.view === value);
  const item = Math.floor(Math.min(124 * Math.min(TIGHT, Math.max(1, fontScale)), (width - 32 - 2 * (PAD + EDGE)) / items.length));
  /* Dolgu kayarken yazıların rengi de aynı değerle değişir. */
  const move = useRef(new Animated.Value(at)).current;
  const [still, setStill] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setStill);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setStill);
    return () => sub.remove();
  }, []);
  useEffect(() => {
    if (still) return move.setValue(at);
    const run = Animated.spring(move, { toValue: at, stiffness: 420, damping: 34, mass: 1, useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [move, at, still]);

  const bottom = lift(inset.bottom);
  const veil = navSpace(inset.bottom) + FADE;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: veil, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: bottom }}>
      {/* Kaydırılan içerik çubuğun arkasında yumuşakça kaybolsun. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="perde" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={t.bg} stopOpacity={0} />
              <Stop offset="0.55" stopColor={t.bg} stopOpacity={0.85} />
              <Stop offset="1" stopColor={t.bg} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#perde)" />
        </Svg>
      </View>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row', padding: PAD, borderRadius: HEIGHT / 2, borderWidth: EDGE, borderColor: t.line, backgroundColor: t.fill,
          boxShadow: t.dark ? '0 6px 20px rgba(0, 0, 0, 0.45)' : '0 6px 20px rgba(31, 42, 39, 0.14), 0 1px 3px rgba(31, 42, 39, 0.10)',
        }}
      >
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute', left: PAD, top: PAD, width: item, height: ITEM, borderRadius: ITEM / 2, backgroundColor: t.acc,
            transform: [{ translateX: Animated.multiply(move, item) }],
          }}
        />
        {items.map((x, i) => {
          const on = i === at;
          const near = { inputRange: [i - 1, i, i + 1], extrapolate: 'clamp' as const };
          return (
            <Pressable
              key={x.view}
              testID={`sekme-${x.view}`}
              onPress={() => (on ? onAgain() : onChange(x.view))}
              accessibilityRole="tab"
              accessibilityLabel={x.title}
              accessibilityState={{ selected: on }}
              android_ripple={{ color: on ? `${t.on}33` : `${t.acc}2e`, foreground: true }}
              hitSlop={{ top: PAD, bottom: PAD }}
              style={{ width: item, height: ITEM, borderRadius: ITEM / 2, overflow: 'hidden' }}
            >
              <Animated.View style={{ flex: 1, opacity: move.interpolate({ ...near, outputRange: [1, 0, 1] }) }}>
                <Face icon={x.icon} title={x.title} color={t.mut} />
              </Animated.View>
              <Animated.View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[StyleSheet.absoluteFill, { opacity: move.interpolate({ ...near, outputRange: [0, 1, 0] }) }]}>
                <Face icon={x.icon} title={x.title} color={t.on} />
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
