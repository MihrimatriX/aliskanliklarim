import {
  registerWidgetConfigurationScreen, registerWidgetTaskHandler, requestWidgetUpdate, type WidgetInfo, type WidgetTaskHandlerProps,
} from 'react-native-android-widget';
import { widgetPress } from '../core/widget';
import { getState, mark, setCount, tick } from '../store';
import { both, claim, forget, NAMES, pickOf, type Name } from './draw';
import { Setup } from './Setup';

export { Gallery } from './Gallery';

const render = (info: WidgetInfo) => {
  const { calc } = getState();
  const name = info.widgetName as Name;
  return both(name, calc, pickOf(calc, name, info.widgetId), info);
};

/** Uygulama kapalıyken de çalışır: widget eklenince, yarım saatte bir ve düğmesine dokununca. */
export async function onWidget({ widgetInfo, widgetAction, clickAction, clickActionData, renderWidget }: WidgetTaskHandlerProps) {
  if (widgetAction === 'WIDGET_DELETED') return forget(widgetInfo.widgetId);
  if (widgetAction === 'WIDGET_ADDED') claim(widgetInfo.widgetName as Name, widgetInfo.widgetId);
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
  renderWidget(render(widgetInfo));
}

export const register = () => {
  registerWidgetTaskHandler(onWidget);
  registerWidgetConfigurationScreen(Setup);
};
export const refresh = () => {
  for (const widgetName of NAMES) void requestWidgetUpdate({ widgetName, renderWidget: render }).catch(() => undefined);
};
