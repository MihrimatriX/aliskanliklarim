import { useEffect } from 'react';
import { openSheet, useStore } from '../store';
import { BreakSheet } from './BreakSheet';
import { gallery } from '../platform/widget';
import { DataSheet, EraseSheet, RestoreSheet } from './DataSheets';
import { EditSheet } from './EditSheet';
import { HabitSheet } from './HabitSheet';
import { MeSheet } from './MeSheet';
import { NoteSheet } from './NoteSheet';
import { CardsSheet, FilterSheet, OrderSheet, SettingsSheet } from './SettingsSheet';

const NOBODY = {};

/** Açık pencere; bir anda yalnız biri açıktır. */
export function Sheets() {
  const sheet = useStore((s) => s.sheet);
  const calc = useStore((s) => s.calc);
  const demo = useStore((s) => s.demo);
  const sel = useStore((s) => s.sel);
  const only = useStore((s) => s.only);
  const id = sheet && 'id' in sheet ? sheet.id : undefined;
  const h = calc.habits.find((x) => x.id === id);
  const lost = !!id && !h;
  useEffect(() => { if (lost) openSheet(null); }, [lost]);
  if (!sheet || lost) return null;
  const Gallery = gallery();
  switch (sheet.kind) {
    case 'habit': return h ? <HabitSheet key={h.id} calc={calc} h={h} day={sheet.day} /> : null;
    case 'edit': return <EditSheet key={id ?? 'yeni'} h={h} plan={calc.data.plan} today={calc.today} draft={sheet.draft} />;
    case 'me': return <MeSheet me={calc.data.plan.me ?? NOBODY} draft={sheet.draft} />;
    case 'data': return <DataSheet />;
    case 'widgets': return Gallery ? <Gallery calc={calc} /> : null;
    case 'break': return <BreakSheet breaks={calc.data.plan.mola} today={calc.today} />;
    case 'note': return <NoteSheet key={sel} day={sel} today={calc.today} note={calc.noteOf(sel)} draft={sheet.draft} />;
    case 'settings': return <SettingsSheet calc={calc} />;
    case 'order': return <OrderSheet calc={calc} />;
    case 'cards': return <CardsSheet calc={calc} />;
    case 'filter': return <FilterSheet calc={demo ?? calc} only={only} />;
    case 'restore': return <RestoreSheet full={calc.data.plan.habits.length > 0} />;
    case 'erase': return <EraseSheet />;
  }
}
