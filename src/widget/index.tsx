import { registerWidgetTaskHandler, requestWidgetUpdate, type WidgetTaskHandlerProps } from 'react-native-android-widget';
import { widgetDay, widgetPress } from '../core/widget';
import { getState, mark, setCount, tick } from '../store';
import { themeOf } from '../ui/palette';
import { TodayWidget } from './TodayWidget';

const NAME = 'Bugun';

function draw() {
  const { calc } = getState();
  const { renk, mod } = calc.data.plan.look;
  const day = widgetDay(calc);
  /* Uygulamada açık ya da koyu seçildiyse widget de öyle kalır, yoksa telefona uyar. */
  const light = <TodayWidget day={day} t={themeOf(renk, mod === 'koyu')} />;
  const dark = <TodayWidget day={day} t={themeOf(renk, mod !== 'acik')} />;
  return { light, dark };
}

/** Uygulama kapalıyken de çalışır: widget eklenince, yarım saatte bir ve düğmesine dokununca. */
export async function onWidget({ widgetAction, clickAction, clickActionData, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return;
  tick();
  if (widgetAction === 'WIDGET_CLICK' && clickAction === 'ISARET') {
    const { calc, today } = getState();
    const id = String(clickActionData?.id);
    const press = widgetPress(calc, id);
    const h = calc.habits.find((x) => x.id === id);
    if (press && h) {
      if ('count' in press) setCount(h, today, press.count);
      else mark(h, today, press.set);
    }
  }
  renderWidget(draw());
}

export const register = () => registerWidgetTaskHandler(onWidget);
export const refresh = () => void requestWidgetUpdate({ widgetName: NAME, renderWidget: draw }).catch(() => undefined);
