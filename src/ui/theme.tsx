import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { useStore } from '../store';
import { isDark, themeOf, type Theme } from './palette';

const Ctx = createContext<Theme>(themeOf('yesil', false));
export const useTheme = () => useContext(Ctx);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const look = useStore((s) => s.data.plan.look);
  const dark = isDark(look.mod, useColorScheme() === 'dark');
  const theme = useMemo(() => themeOf(look.renk, dark), [look.renk, dark]);
  return <Ctx.Provider value={theme}>{children}</Ctx.Provider>;
}
