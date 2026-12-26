import type { ColorName, ModeName } from '../core/types';

export type Hex = `#${string}`;
type Pair = readonly [light: Hex, dark: Hex];

/* Nötr tonlar herkeste aynıdır; uygulamanın tek rengi RENK içinden seçilir. */
const BASE = {
  bg: ['#ffffff', '#141817'], card: ['#ffffff', '#181d1b'], fill: ['#f1f5f3', '#232b28'],
  ink: ['#1f2a27', '#e6ebe9'], mut: ['#5b6864', '#a0ada8'], line: ['#e3e8e6', '#2c3431'],
  ring: ['#a9b6b1', '#5c6b65'], field: ['#8b9a95', '#64746e'], danger: ['#a8322b', '#f09a92'],
} as const satisfies Record<string, Pair>;
type Accent = Record<'acc' | 'on' | 'soft' | 'mid', Pair>;
const COLORS: Record<ColorName, Accent> = {
  yesil: { acc: ['#2b7a5e', '#6cc4a1'], on: ['#ffffff', '#10211a'], soft: ['#d5e8df', '#2a493c'], mid: ['#a3cdbb', '#3f7260'] },
  mavi: { acc: ['#3265af', '#8cb6f4'], on: ['#ffffff', '#141d2b'], soft: ['#d1e3fc', '#2e425e'], mid: ['#a3c3f2', '#476796'] },
  mor: { acc: ['#7052a6', '#bca7ec'], on: ['#ffffff', '#1f1a29'], soft: ['#e4dcf9', '#453b5b'], mid: ['#c6b7ec', '#6c5b90'] },
  gul: { acc: ['#9d416a', '#e799b7'], on: ['#ffffff', '#28171e'], soft: ['#f8d7e2', '#583442'], mid: ['#e9adc3', '#8c5168'] },
  kiremit: { acc: ['#9c4d1e', '#e9a17c'], on: ['#ffffff', '#291910'], soft: ['#f9dacb', '#593827'], mid: ['#eab397', '#8d5639'] },
  siyah: { acc: ['#2a302e', '#dfe5e2'], on: ['#ffffff', '#171b1a'], soft: ['#d9dedc', '#363d3a'], mid: ['#a9b1ae', '#5d6763'] },
};
export type Theme = Record<keyof typeof BASE | keyof Accent, Hex> & { dark: boolean };

export function themeOf(color: ColorName, dark: boolean): Theme {
  const i = dark ? 1 : 0;
  const all: Record<string, Pair> = { ...BASE, ...COLORS[color] };
  return { ...Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v[i]])), dark } as Theme;
}
export const isDark = (mode: ModeName, device: boolean) => (mode ? mode === 'koyu' : device);
