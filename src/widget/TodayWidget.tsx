import type { ReactElement } from 'react';
import { FlexWidget, ListWidget, SvgWidget, TextWidget } from 'react-native-android-widget';
import { iconXml } from '../core/icons';
import type { WidgetDay, WidgetRow } from '../core/widget';
import type { Theme } from '../ui/palette';

const REGULAR = 'Figtree_400Regular';
const STRONG = 'Figtree_600SemiBold';

function Pill({ row, t }: { row: WidgetRow; t: Theme }) {
  const full = row.state === 2;
  return (
    <FlexWidget
      clickAction="ISARET"
      clickActionData={{ id: row.id }}
      accessibilityLabel={full ? `${row.name}: yapıldı` : `${row.name}: ${row.action}`}
      style={{ width: 72, height: 48, justifyContent: 'center', alignItems: 'center' }}
    >
      <FlexWidget style={{ width: 64, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', backgroundColor: full ? t.acc : row.state === 1 || row.started ? t.soft : t.card, borderWidth: 1, borderColor: full ? t.acc : row.state === 1 || row.started ? t.mid : t.ring }}>
        {full
          ? <SvgWidget svg={iconXml('ok', t.on)} style={{ width: 20, height: 20 }} />
          : <TextWidget text={row.action} maxLines={1} allowFontScaling={false} style={{ fontSize: 14, fontFamily: STRONG, color: row.state === 1 || row.started ? t.ink : t.acc }} />}
      </FlexWidget>
    </FlexWidget>
  );
}

/** Ana ekrandaki "Bugün" listesi. Yazıya dokununca uygulama açılır, düğme oradan işaretler. */
export function TodayWidget({ day, t }: { day: WidgetDay; t: Theme }): ReactElement {
  return (
    <FlexWidget style={{ width: 'match_parent', height: 'match_parent', flexDirection: 'column', backgroundColor: t.card, borderRadius: 22, paddingTop: 12, paddingBottom: 6 }}>
      <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 6 }}>
        <TextWidget text="Bugün" style={{ fontSize: 17, fontFamily: STRONG, color: t.ink }} />
        <TextWidget text={day.status} style={{ fontSize: 14, fontFamily: REGULAR, color: t.mut }} />
      </FlexWidget>
      {day.rows.length ? (
        <ListWidget style={{ width: 'match_parent', height: 'match_parent' }}>
          {day.rows.map((row) => (
            <FlexWidget key={row.id} style={{ width: 'match_parent', flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 10, paddingVertical: 1 }}>
              <FlexWidget clickAction="OPEN_APP" style={{ flex: 1, height: 48, flexDirection: 'row', alignItems: 'center' }}>
                <SvgWidget svg={iconXml(row.icon, t.acc)} style={{ width: 22, height: 22, marginRight: 12 }} />
                <TextWidget text={row.name} maxLines={1} truncate="END" style={{ fontSize: 16, fontFamily: REGULAR, color: row.state === 2 ? t.mut : t.ink }} />
              </FlexWidget>
              <Pill row={row} t={t} />
            </FlexWidget>
          ))}
        </ListWidget>
      ) : (
        <FlexWidget clickAction="OPEN_APP" style={{ width: 'match_parent', flex: 1, justifyContent: 'center', paddingHorizontal: 16 }}>
          <TextWidget text={day.empty} style={{ fontSize: 15, fontFamily: REGULAR, color: t.mut }} />
        </FlexWidget>
      )}
    </FlexWidget>
  );
}
