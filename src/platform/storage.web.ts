/**
 * Tarayıcı sürümünün kaydı. Tanıtım sayfası öbür projelerle aynı adreste durduğu ve
 * `localStorage` adres başına ortak olduğu için bütün anahtarlar kendi önekiyle yazılır.
 */
const PREFIX = 'aliskanliklarim:';
export const storage = {
  get: (key: string): string | null => localStorage.getItem(PREFIX + key),
  set: (key: string, value: string): void => localStorage.setItem(PREFIX + key, value),
  remove: (key: string): void => localStorage.removeItem(PREFIX + key),
  keys: (): string[] => Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).map((k) => k.slice(PREFIX.length)),
};
