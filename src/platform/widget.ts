import { Platform } from 'react-native';

type Widget = typeof import('../widget');
let widget: Widget | null = null;

/** Widget yalnız Android'de ve kurulu uygulamada vardır; Expo Go'da sessizce atlanır. */
export function startWidget() {
  if (Platform.OS !== 'android') return;
  try {
    widget = require('../widget') as Widget;
    widget.register();
  } catch {
    widget = null;
  }
}
export const refreshWidget = () => {
  try {
    widget?.refresh();
  } catch {
    widget = null;
  }
};
