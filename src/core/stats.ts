import { ALL_DAYS, goalAt, pct, sum, targetOf, weeklyOf, type Calc, type Count } from './calc';
import { add, DAYS_LONG, dow, fmtTime, monday, monthOf, shiftMonth, dayOfMonth, diff } from './date';
import { decimal } from './text';
import type { Day, Habit, Range } from './types';

/* Her işlev bir kartın verisini döndürür; yeterli kayıt yoksa null döner ve kart görünmez. */

export function scope(c: Calc, range: Range, onlyId: string) {
  const one = c.habits.find((h) => h.id === onlyId) ?? null;
  const hs = one ? [one] : c.habits;
  const first = c.firstDay(hs);
  const start = add(c.today, 1 - range);
  const from = start < first ? first : start;
  const age = diff(c.today, first);
  return { one, hs, first, start, from, age, range };
}
export type Scope = ReturnType<typeof scope>;

const dative = (r: Range) => (r === 365 ? 'yıla' : r === 90 ? '3 aya' : '30 güne');

export function overview(c: Calc, s: Scope) {
  const { one, hs, from, first, start, range } = s;
  const days = c.span(from, c.today, hs).filter((x) => x[1]);
  const [k, n] = sum(days);
  if (!n) return null;
  const weekly = !!one && !!weeklyOf(one, c.today);
  const full = days.filter((x) => x[0] === x[1]).length;
  const none = days.filter((x) => !x[0]).length;
  let half = 0;
  let breaks = 0;
  for (let d = from; d <= c.today; d = add(d, 1)) {
    if (c.inBreak(d)) breaks++;
    if (one && c.counted(one, d) && c.value(one, d) === 1) half++;
  }
  let compare = '';
  const prev = add(c.today, 1 - 2 * range);
  if (first <= prev) {
    const [a, b] = sum(c.span(prev, add(start, -1), hs));
    const f = pct(k, n) - pct(a, b);
    if (b)
      compare = f
        ? `Önceki ${dative(range)} göre ${Math.abs(f)} puan ${f > 0 ? 'yüksek' : 'düşük'}`
        : `Önceki ${dative(range)} göre aynı`;
  }
  const unit = weekly ? 'kez' : 'gün';
  const parts = one
    ? [[full - half, 'yaptın'], [half, 'biraz'], [none, 'yapmadın']] as const
    : [[full, 'tam'], [days.length - full - none, 'kısmen'], [none, 'boş']] as const;
  return {
    rate: pct(k, n),
    text: one
      ? weekly ? `${n} seferin ${k} tanesini yaptın` : `${n} günün ${k} tanesinde yaptın`
      : `${n} planın ${k} tanesi yapıldı`,
    compare,
    breaks,
    parts: parts.map(([x, t], tone) => ({ count: x, tone, label: `${x} ${unit} ${t}` })),
  };
}

/** Gidişat: her nokta son 7 günün, yıllık görünümde son 30 günün ortalaması. */
export function trend(c: Calc, { range, from, first, hs, age }: Scope) {
  if (age < 10) return null;
  const w = range === 365 ? 30 : 7;
  const base = add(from, 1 - w) < first ? first : add(from, 1 - w);
  const days = c.span(base, c.today, hs);
  const points: { day: Day; rate: number }[] = [];
  let k = 0;
  let n = 0;
  days.forEach((x, i) => {
    k += x[0];
    n += x[1];
    if (i >= w) {
      k -= days[i - w]![0];
      n -= days[i - w]![1];
    }
    const day = add(base, i);
    if (i >= w - 1 && n && day >= from) points.push({ day, rate: pct(k, n) });
  });
  return points.length < 5 ? null : { window: w, points };
}

/**
 * Haftalık hedefte kaçan sefer haftanın sonuna yazıldığı için gün karşılaştırmasına girmez;
 * tek başına seçilirse yaptığı günler gösterilir.
 */
const possible = (c: Calc, h: Habit, d: Day) =>
  weeklyOf(h, d) ? c.isDone(h, d) || (!c.inBreak(d) && c.value(h, d) !== -1) : c.planned(h, d);

export function weekdays(c: Calc, { from, hs, one, age }: Scope) {
  if (age < 14) return null;
  const free = !!one && !!weeklyOf(one, c.today);
  const s: Count[] = ALL_DAYS.map(() => [0, 0]);
  for (let d = from; d <= c.today; d = add(d, 1))
    for (const h of hs) {
      if (d === c.today && !c.value(h, d)) continue;
      if (free ? weeklyOf(h, d) && possible(c, h, d) : !weeklyOf(h, d) && c.planned(h, d)) {
        const x = s[dow(d)]!;
        x[1]++;
        if (c.isDone(h, d)) x[0]++;
      }
    }
  const rates = s.map(([k, n]) => (n ? pct(k, n) : null));
  const known = rates.filter((x): x is number => x !== null);
  if (known.length < 2) return null;
  const hi = Math.max(...known);
  const lo = Math.min(...known);
  const single = (x: number) => known.filter((y) => y === x).length === 1;
  const clear = hi - lo >= 8 && (single(hi) || (!free && single(lo)));
  const best = single(hi) ? rates.indexOf(hi) : -1;
  const say = free
    ? [single(hi) && `en çok ${DAYS_LONG[best]} günü yapıyorsun`]
    : [single(hi) && `en iyi günün ${DAYS_LONG[best]}`, single(lo) && `en zorlandığın gün ${DAYS_LONG[rates.indexOf(lo)]}`];
  const joined = say.filter(Boolean).join(', ');
  return {
    rates,
    best: clear ? best : -1,
    text: clear
      ? `E${joined.slice(1)}.`
      : hi - lo < 8 ? 'Günlerin birbirine yakın gidiyor.' : free ? 'Her günde ne sıklıkta yaptığın' : 'Her günün tamamlanma oranı',
  };
}

/* Saatlerde gün 04.00'te başlar: gece yarısından sonra işaretlenen, akşamın devamı sayılır. */
const SHIFT = 240;
const clock = (m: number) => fmtTime((m + SHIFT) % 1440);
const times = (c: Calc, h: Habit, from: Day): number[] => {
  const o: number[] = [];
  for (let d = from; d <= c.today; d = add(d, 1)) {
    const t = c.data.log[d]?.[`t_${h.id}`];
    if (typeof t === 'number' && c.isDone(h, d)) o.push((t + 1440 - SHIFT) % 1440);
  }
  return o;
};
export const slotName = (i: number) => {
  const a = (4 + 2 * i) % 24;
  return `${fmtTime(a * 60)} ile ${String(a + 2).padStart(2, '0')}.00 arası`;
};

export function hours(c: Calc, { from, hs, age }: Scope) {
  if (!hs.length) return null;
  const all = hs.flatMap((h) => times(c, h, from));
  if (all.length < 10) return age < 14 ? null : { waiting: all.length, bins: [], best: -1, text: '' };
  const bins = Array<number>(12).fill(0);
  for (const m of all) bins[Math.floor(m / 120)]!++;
  const hi = Math.max(...bins);
  const best = bins.lastIndexOf(hi) === bins.indexOf(hi) ? bins.indexOf(hi) : -1;
  return {
    waiting: -1,
    bins,
    best,
    text: best >= 0
      ? `En çok ${slotName(best).replace(' arası', ' arasında')} işaretliyorsun.`
      : 'İşaretlerin günün farklı saatlerine yayılıyor.',
  };
}

/** Kutu: -1 planda yok, 0 yapılmadı, 1 biraz, 2 yapıldı, 3 bugün, henüz bekliyor. */
export type Cell = -1 | 0 | 1 | 2 | 3;
export function week7(c: Calc, hs: Habit[]) {
  const days = ALL_DAYS.map((i) => add(c.today, i - 6));
  return {
    days,
    rows: hs.map((h) => {
      const [k, n] = sum(c.span(days[0]!, c.today, [h]));
      return {
        habit: h,
        label: `${h.name}: ${n} ${weeklyOf(h, c.today) ? 'seferin' : 'günün'} ${k} tanesinde yapıldı`,
        cells: days.map((d): Cell => {
          const v = c.shown(h, d);
          if (v) return v as Cell;
          return !c.planned(h, d) ? -1 : d === c.today ? 3 : 0;
        }),
      };
    }),
  };
}

/** Son 16 hafta; her sütun bir hafta. */
export function grid(c: Calc, h: Habit) {
  const W = 16;
  const s0 = add(monday(c.today), -7 * (W - 1));
  let last = '';
  return Array.from({ length: W }, (_, w) => {
    const a = add(s0, w * 7);
    const end = add(a, 6);
    const month = monthOf(end);
    const label = month !== last && (w > 0 || dayOfMonth(end) < 22) ? month : '';
    last = month;
    const cells = ALL_DAYS.map((i): Cell => {
      const d = add(a, i);
      const v = c.shown(h, d);
      return d > c.today || (!c.planned(h, d) && v < 1) ? -1 : (Math.max(0, v) as Cell);
    });
    return { label, cells };
  });
}

/** Son 6 ayın oranları; en az iki dolu ay gerekir. */
export function months(c: Calc, h: Habit) {
  const list: string[] = [];
  let m = monthOf(c.today);
  for (let i = 0; i < 6; i++) {
    list.unshift(m);
    m = shiftMonth(m, -1);
  }
  const v = list.map((month) => {
    const [k, n] = c.inMonth(h, month);
    return { month, rate: n ? pct(k, n) : null };
  });
  while (v.length && v[0]!.rate === null) v.shift();
  return v.filter((x) => x.rate !== null).length < 2 ? null : v;
}

/** Kaçırınca dönüş: bir yapıştan sonra başlayan aralar kaç planlı gün sürmüş. */
export function comeback(c: Calc, { from, hs, age }: Scope) {
  if (age < 14) return null;
  const g = [0, 0, 0] as [number, number, number];
  for (const h of hs) {
    let run = 0;
    let started = '';
    let done = false;
    const close = (open: boolean) => {
      if (run && started >= from && (!open || run > 2)) g[Math.min(run, 3) - 1]!++;
      run = 0;
    };
    for (let d = h.start; d <= c.today; d = add(d, 1)) {
      if (!c.counted(h, d)) continue;
      if (c.isDone(h, d)) {
        close(false);
        done = true;
      } else if (done && !run++) started = d;
    }
    close(true);
  }
  const n = g[0] + g[1] + g[2];
  if (n < 5) return null;
  return {
    text: pct(g[0], n) >= 50
      ? `${n} aranın ${g[0]} tanesi tek seferde bitti, hemen döndün.`
      : `${n} aranın ${n - g[0]} tanesi bir seferden uzun sürdü.`,
    rows: ['Bir kez atlayıp döndün', 'İki kez atladın', 'Üç kez ya da daha çok'].map((label, i) => ({ label, rate: pct(g[i]!, n) })),
  };
}

/** Hangi gün hangisi: alışkanlık ve haftanın günü kesişimi. Bugün katılmaz. */
export function matrix(c: Calc, { from, hs: all, one, age }: Scope) {
  if (one || age < 14) return null;
  const hs = all.filter((h) => !weeklyOf(h, c.today));
  const table = hs.map((h) => {
    const s: Count[] = ALL_DAYS.map(() => [0, 0]);
    for (let d = from < h.start ? h.start : from; d < c.today; d = add(d, 1))
      if (!weeklyOf(h, d) && c.planned(h, d)) {
        const x = s[dow(d)]!;
        x[1]++;
        if (c.isDone(h, d)) x[0]++;
      }
    return s;
  });
  if (!table.some((s) => s.some((x) => x[1] > 1))) return null;
  let low: { p: number; h: Habit; g: number } | null = null;
  for (let i = 0; i < hs.length; i++) {
    const own = pct(...sum(table[i]!));
    for (let g = 0; g < 7; g++) {
      const [a, b] = table[i]![g]!;
      const p = pct(a, b);
      if (b >= 4 && own - p >= 15 && (!low || p < low.p)) low = { p, h: hs[i]!, g };
    }
  }
  return {
    text: low
      ? `En çok zorlayan: ${DAYS_LONG[low.g]} günü ${low.h.name}.`
      : 'Hiçbir gün bir alışkanlığı belirgin biçimde zorlamıyor.',
    rows: hs.map((h, i) => ({ habit: h, rates: table[i]!.map(([a, b]) => (b ? pct(a, b) : null)) })),
    someWeekly: hs.length < all.length,
  };
}

/**
 * Birlikte gidenler: a yapılan ve yapılmayan günlerde b'nin oranı.
 * Yalnız rastlantıyla açıklanması zor farklar (z > 2,3 ve en az 10 puan) gösterilir.
 */
export function together(c: Calc, { from, one, age, range }: Scope) {
  const hs = c.habits;
  if (age < 14 || hs.length < 2) return null;
  const o: { a: Habit; b: Habit; with: number; without: number; z: number; late: boolean }[] = [];
  for (const a of one ? [one] : hs)
    for (const b of hs) {
      if (a === b) continue;
      let k1 = 0, n1 = 0, k0 = 0, n0 = 0;
      for (let d = from; d < c.today; d = add(d, 1))
        if (possible(c, a, d) && possible(c, b, d)) {
          const y = c.isDone(b, d) ? 1 : 0;
          if (c.isDone(a, d)) { n1++; k1 += y; } else { n0++; k0 += y; }
        }
      if (n1 < 8 || n0 < 8) continue;
      const p = (k1 + k0) / (n1 + n0);
      const z = (k1 / n1 - k0 / n0) / Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n0) || 1);
      if (z > 2.3 && pct(k1, n1) - pct(k0, n0) >= 10)
        o.push({ a, b, with: pct(k1, n1), without: pct(k0, n0), z, late: !one && hs.indexOf(a) > hs.indexOf(b) });
    }
  /* Aynı ikili bir kez gösterilir; varsa günde önce gelen öne yazılır. */
  const pairs = o
    .filter((x) => !x.late || !o.some((y) => y.a === x.b && y.b === x.a))
    .sort((x, y) => y.z - x.z)
    .slice(0, 3);
  return {
    text: pairs[0]
      ? `${pairs[0].a.name} olan günlerde ${pairs[0].b.name} daha sık oluyor.`
      : `Bu aralıkta belirgin bir bağ görünmüyor.${range < 365 ? ' Daha uzun bir aralık dene.' : ''}`,
    pairs,
  };
}

/** Saat düzeni: işaret saatlerinin ortadaki yarısı ne kadar dar. */
export function regularity(c: Calc, { from, hs, age }: Scope) {
  if (age < 14) return null;
  const round5 = (v: number) => Math.round(v / 5) * 5;
  const rows = hs.flatMap((h) => {
    const t = times(c, h, from).sort((a, b) => a - b);
    if (t.length < 8) return [];
    const q = (x: number) => round5(t[Math.round((t.length - 1) * x)]!);
    return [{ habit: h, a: q(0.25), m: q(0.5), b: q(0.75) }];
  });
  if (!rows.length) return null;
  const width = (x: (typeof rows)[number]) => x.b - x.a;
  const max = Math.max(120, ...rows.map(width));
  const best = [...rows].sort((x, y) => width(x) - width(y))[0]!;
  return {
    text: rows.length > 1
      ? `Saati en oturmuş olan ${best.habit.name}, genelde ${clock(best.m)} civarı.`
      : `Genelde ${clock(best.m)} civarında işaretliyorsun.`,
    rows: rows.map((x) => ({
      habit: x.habit,
      label: `${clock(x.a)} ile ${clock(x.b)}`,
      width: Math.max(2, Math.round((width(x) / max) * 100)),
    })),
  };
}

/** Alışkanlıkların oranı ve önceki döneme göre puan farkı. */
export function ranking(c: Calc, { from, hs, start, range, one }: Scope) {
  if (one) return null;
  const prev = add(c.today, 1 - 2 * range);
  const rows = hs.map((habit) => {
    const [k, n] = sum(c.span(from, c.today, [habit]));
    let delta: number | null = null;
    if (habit.start <= prev) {
      const [a, b] = sum(c.span(prev, add(start, -1), [habit]));
      if (b && n) delta = pct(k, n) - pct(a, b);
    }
    return { habit, rate: n ? pct(k, n) : null, delta };
  });
  if (!rows.some((r) => r.rate !== null)) return null;
  const known = rows.filter((r): r is typeof r & { delta: number } => r.delta !== null).sort((a, b) => b.delta - a.delta);
  const up = known[0];
  const down = known.at(-1);
  const move = [
    up && up.delta >= 5 && `${up.habit.name} ${up.delta} puan yükseldi`,
    down && down.delta <= -5 && `${down.habit.name} ${-down.delta} puan düştü`,
  ].filter(Boolean).join(', ');
  return {
    text: !known.length ? '' : move ? `Önceki ${dative(range)} göre ${move}.` : 'Oranların önceki döneme yakın.',
    rows,
  };
}

export function streaks(c: Calc, h: Habit): [current: number, best: number] {
  let cur = 0;
  let best = 0;
  for (let d = h.start; d <= c.today; d = add(d, 1)) {
    if (!c.counted(h, d)) continue;
    cur = c.isDone(h, d) ? cur + 1 : 0;
    if (cur > best) best = cur;
  }
  return [cur, best];
}

export function facts(c: Calc, h: Habit): { label: string; value: string }[] {
  const { today } = c;
  const weekly = weeklyOf(h, today);
  const target = targetOf(h, today);
  const out: { label: string; value: string }[] = [];
  const push = (label: string, value: string) => out.push({ label, value });

  if (weekly) {
    push('Bu hafta', `${c.week(h, today).done} / ${weekly} kez`);
    let n = 0;
    let k = 0;
    for (let i = 1, a = monday(today); i < 13; i++) {
      a = add(a, -7);
      if (a < h.start || !weeklyOf(h, a)) break;
      const w = c.week(h, a);
      if (!w.days.size) continue;
      n++;
      if (!w.missed) k++;
    }
    if (n) push('Hedefi tutan hafta', `${n} haftanın ${k} tanesi`);
  }
  if (target) {
    const l: number[] = [];
    for (let d = add(today, -29); d <= today; d = add(d, 1)) if (targetOf(h, d) && c.counted(h, d)) l.push(c.countOf(h, d));
    if (l.length)
      push('Günde ortalama', `${decimal(l.reduce((x, y) => x + y, 0) / l.length, l[0]! > 99 ? 0 : 1)} ${goalAt(h, today)?.u || 'kez'}`);
  }
  const unit = h.hist.some((x) => x.days.length < 7 || x.w) ? 'kez' : 'gün';
  const [cur, best] = streaks(c, h);
  const [a, b] = c.inMonth(h, monthOf(today));
  let total = 0;
  for (const d in c.data.log) if (c.isDone(h, d)) total++;
  push('Son 30 gün', `%${c.rate(h)}`);
  push('Şu anki seri', `${cur} ${unit}`);
  push('En uzun seri', `${best} ${unit}`);
  push('Bu ay', b ? `${a} / ${b} ${weekly ? 'kez' : 'gün'}` : 'henüz yok');
  push(target ? 'Hedefe ulaştığın gün' : 'Toplam', `${total}${target ? '' : ' kez'}`);
  const t = times(c, h, add(today, -89)).sort((x, y) => x - y);
  if (t.length > 4) push('Genelde', `${clock((Math.round(t[t.length >> 1]! / 5) * 5) % 1440)} civarı`);
  return out;
}

export function notes(c: Calc, from: Day) {
  const o: { day: Day; text: string; state: string }[] = [];
  let count = 0;
  for (let d = c.today; d >= from; d = add(d, -1)) {
    const text = c.noteOf(d);
    if (!text) continue;
    count++;
    if (o.length === 10) continue;
    const [k, n] = c.dayStat(d);
    o.push({ day: d, text, state: c.inBreak(d) ? 'mola' : n ? `${k} / ${n}` : '' });
  }
  return count ? { rows: o, more: count > 10 } : null;
}
