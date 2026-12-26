import { ALL_DAYS, PART_ORDER } from './calc';
import { ICONS, type IconKey, type IconName } from './icons';
import { lower, upper } from './text';
import type { CardName, ColorName, Day, Goal, Habit, Look, ModeName, Part, Plan } from './types';

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

type Preset = { name: string; cue: string; part: Part; days?: number[]; goal?: Pick<Goal, 'n' | 'u' | 'w'> };
export const PRESETS: Preset[] = [
  { name: 'Su içmek', cue: '', part: 'gun', goal: { n: 8, u: 'bardak' } },
  { name: 'Diş fırçalamak', cue: 'Kahvaltıdan sonra', part: 'sabah' },
  { name: 'Egzersiz', cue: 'Sabah', part: 'sabah', days: [0, 2, 4] },
  { name: 'Yürüyüş', cue: 'Öğle arasında', part: 'gun', goal: { w: 3 } },
  { name: 'Düzenli öğün', cue: 'Öğle arasında', part: 'gun' },
  { name: 'Odaklı çalışma', cue: 'İşe başlarken', part: 'gun', days: [0, 1, 2, 3, 4] },
  { name: 'Sevdiklerinle zaman', cue: 'Akşam yemeğinden sonra', part: 'aksam' },
  { name: 'Kitap okumak', cue: 'Yatmadan önce', part: 'aksam' },
  { name: 'Erken yatmak', cue: 'Saat 23.00 olunca', part: 'aksam' },
];
export const fromPreset = (p: Preset, start: Day, id = uid()): Habit => ({
  id, name: p.name, cue: p.cue, part: p.part, start,
  hist: [{ from: start, days: [...(p.days ?? ALL_DAYS)], ...p.goal }],
});

export const COLOR_NAMES: Record<ColorName, string> = {
  yesil: 'Yeşil', mavi: 'Mavi', mor: 'Mor', gul: 'Gül', kiremit: 'Kiremit', siyah: 'Siyah',
};
export const MODE_NAMES: Record<ModeName, string> = { '': 'Cihaza göre', acik: 'Açık', koyu: 'Koyu' };
export const CARD_NAMES: Record<CardName, string> = {
  hafta: 'Son günlerin tablosu', gidis: 'Gidişat', gunler: 'Haftanın günleri', saatler: 'Günün saatleri',
  liste: 'Alışkanlıkların oranları', donus: 'Kaçırınca dönüş', esles: 'Hangi gün hangisi',
  birlikte: 'Birlikte gidenler', duzen: 'Saat düzeni', notlar: 'Günlük notların',
};
export const keysOf = <K extends string>(o: Record<K, unknown>) => Object.keys(o) as K[];

export const defaultLook = (): Look => ({ renk: 'yesil', mod: '', tik: 1, sira: 0, bolum: 0, gizli: [] });
export const emptyPlan = (): Plan => ({ id: uid(), dayEnd: 3, habits: [], look: defaultLook(), mola: [] });

export const PICKABLE: IconName[] = [
  'su', 'dis', 'agirlik', 'adim', 'kase', 'kahve', 'hap', 'kitap', 'kalem', 'hedef', 'nota',
  'insan', 'kalp', 'ev', 'yaprak', 'para', 'telefon', 'ay', 'gunes', 'gunduz', 'yildiz',
];
const BY_NAME: [IconName, string[]][] = [
  ['su', ['su ']], ['dis', ['diş ']], ['kitap', ['kitap', 'oku']], ['adim', ['yürü', 'koş', 'adım']],
  ['agirlik', ['egzersiz', 'spor', 'antrenman', 'esneme', 'pilates']], ['ay', ['yat', 'uyku', 'uyu']],
  ['kase', ['öğün', 'yemek', 'kahvaltı', 'meyve', 'sebze']], ['hedef', ['çalış', 'odak', 'ders', 'kod', 'proje']],
  ['kalem', ['yaz', 'günlük']], ['insan', ['sevdik', 'aile', 'arkadaş', 'çocuk']],
  ['nota', ['gitar', 'piyano', 'müzik', 'şarkı']], ['hap', ['ilaç', 'vitamin']],
  ['para', ['para', 'birikim', 'bütçe']], ['yaprak', ['bitki', 'çiçek', 'bahçe']],
  ['ev', ['ev ', 'temizlik', 'toparla', 'bulaşık']], ['telefon', ['telefon', 'ekran']], ['kahve', ['kahve', 'çay ']],
];
const BY_PART: Record<Part, IconName> = { sabah: 'gunes', gun: 'gunduz', aksam: 'ay' };

/** Simge yerine yazılan harfler: en çok iki harf ya da rakam, büyük yazılır. */
export const letters = (s: string) => upper(s.replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]/g, '')).slice(0, 2);

/** Seçilmiş simge, yoksa addan bulunan, o da yoksa günün vakti. */
export function iconOf(h: Pick<Habit, 'name' | 'part' | 'icon'>): IconKey {
  const own = h.icon?.startsWith('harf:') ? letters(h.icon.slice(5)) : '';
  if (own) return `harf:${own}`;
  if (h.icon && h.icon in ICONS && PICKABLE.includes(h.icon as IconName)) return h.icon as IconName;
  const words = ` ${lower(h.name).replace(/[^0-9a-zçğıöşüâîû]+/g, ' ')} `;
  return BY_NAME.find(([, keys]) => keys.some((k) => words.includes(` ${k}`)))?.[0] ?? BY_PART[h.part];
}
export const isPart = (x: unknown): x is Part => PART_ORDER.includes(x as Part);
