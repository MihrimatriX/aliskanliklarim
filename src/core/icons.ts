/** Uygulamanın kendi çizimleri; 24 birimlik karede, 2 kalınlığında çizgi. */
export const ICONS = {
  gunes: '<circle cx="12" cy="13" r="4"/><path d="M12 4v2M4.9 7.4l1.4 1.3M19.1 7.4l-1.4 1.3M2.5 14h2M19.5 14h2M4 19.5h16"/>',
  agirlik: '<path d="M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10"/>',
  dis: '<path d="M7.5 4C5 4 4 6 4.5 8.5c.6 3 1 3.5 1.3 6C6.2 17.5 6.5 20 8 20c1.8 0 1.4-5.5 4-5.5s2.2 5.5 4 5.5c1.5 0 1.8-2.5 2.2-5.5.3-2.5.7-3 1.3-6C20 6 19 4 16.5 4c-1.9 0-2.7 1-4.5 1S9.4 4 7.5 4z"/>',
  kase: '<path d="M3.5 12h17c0 4.5-3.5 7.5-8.5 7.5S3.5 16.5 3.5 12zM9 8.5c-1-1.5 1-2.5 0-4M14 8.5c-1-1.5 1-2.5 0-4"/>',
  hedef: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  kitap: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
  insan: '<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 19c0-3.5 2.5-5.5 6-5.5s6 2 6 5.5M16.5 14c3 0 5 1.8 5 5"/>',
  su: '<path d="M12 3.5c3.5 4.5 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 2.5-6 6-10.5z"/>',
  kalem: '<path d="M4 20l1-4.5L16 4.5 19.5 8 8.5 19zM14 6.5 17.5 10"/>',
  adim: '<path d="M3 8v8.5a1.5 1.5 0 0 0 1.5 1.5h15a1.5 1.5 0 0 0 1.5-1.5c0-2.3-1.6-3.3-4-3.8-2.8-.6-4.8-2.4-6-5.7L8.5 8.5c-1.8.9-3.7.7-5.5-.5zM3 14.5h7.5M12.5 10.5l-1.5 1M14.8 12.2l-1.3 1.3"/>',
  ay: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  gunduz: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  nota: '<circle cx="7.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/><path d="M10 17.5V6.5L19 4.5v11"/>',
  az: '<path d="M7 12h10" stroke-width="2.6"/>',
  kalp: '<path d="M12 19.5C6.5 15.5 3.5 12.5 3.5 9A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 20.5 9c0 3.5-3 6.5-8.5 10.5z"/>',
  ev: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
  yaprak: '<path d="M5 19C4 10 9 4.5 20 4.5c0 10-5.5 15-13 13.5M5 20c1.5-5 4.5-8 9-10"/>',
  para: '<circle cx="12" cy="12" r="8.5"/><path d="M10 17V7M8 11.5l6-2.5M8 14.5l6-2.5M10 17c3.5 0 5.5-1.5 5.5-4"/>',
  telefon: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>',
  hap: '<path d="M5.2 12.5l7.3-7.3a4.45 4.45 0 0 1 6.3 6.3l-7.3 7.3a4.45 4.45 0 0 1-6.3-6.3zM8.8 8.9l6.3 6.3"/>',
  kahve: '<path d="M4.5 9h12v5.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5zM16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.7M8.5 3.5v2.5M12.5 3.5v2.5"/>',
  yildiz: '<path d="M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.6"/>',
  more: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3"/>',
  set: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  l: '<path d="M14 6l-6 6 6 6"/>',
  r: '<path d="M10 6l6 6-6 6"/>',
  bugun: '<path d="M4 6.5l1.5 1.5L8 5M4 16.5l1.5 1.5L8 15M12 7h8M12 17h8"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  eksi: '<path d="M5 12h14"/>',
  analiz: '<path d="M5 19v-6M12 19V5M19 19v-9"/>',
  yukari: '<path d="M6 14l6-6 6 6"/>',
  asagi: '<path d="M6 10l6 6 6-6"/>',
  zil: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 19.5a2.2 2.2 0 0 0 4 0"/>',
} as const;
export type IconName = keyof typeof ICONS;
/** Hazır simge ya da kişinin kendi harfleri ("harf:AB"). */
export type IconKey = IconName | `harf:${string}`;

/** Simgenin 24 birimlik karedeki çizimi; başka bir SVG'nin içine de konabilir. */
export function iconBody(name: IconKey, color: string, stroke = 2) {
  if (name.startsWith('harf:')) {
    const text = name.slice(5);
    const size = text.length > 1 ? 13.5 : 18;
    return `<text x="12" y="${12 + size * 0.36}" fill="${color}" font-size="${size}" font-weight="700" font-family="Figtree_700Bold, sans-serif" text-anchor="middle">${text}</text>`;
  }
  return `<g fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name as IconName]}</g>`;
}
/** Simgenin tek başına SVG metni. */
export const iconXml = (name: IconKey, color: string, stroke = 2) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${iconBody(name, color, stroke)}</svg>`;
