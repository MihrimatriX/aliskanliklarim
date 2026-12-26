import { File } from 'expo-file-system';
import { startActivityAsync } from 'expo-intent-launcher';
import { Platform, Share } from 'react-native';

const JSON_TYPE = 'application/json';
/** Bundan büyük bir dosya bu uygulamanın yedeği olamaz. */
const MAX = 30_000_000;

/** Kişinin seçtiği yere yazar. Vazgeçerse false döner. */
export async function saveFile(name: string, text: string): Promise<boolean> {
  if (Platform.OS !== 'android') return (await Share.share({ message: text, title: name })).action === Share.sharedAction;
  const answer = await startActivityAsync('android.intent.action.CREATE_DOCUMENT', {
    category: 'android.intent.category.OPENABLE',
    type: JSON_TYPE,
    extra: { 'android.intent.extra.TITLE': name },
  });
  if (!answer.data) return false;
  await new File(answer.data).write(text);
  return true;
}

/** Seçilen dosyanın yazısı; vazgeçilirse null, dosya yedek olamayacak kadar büyükse boş. */
export async function openFile(): Promise<string | null> {
  /* Bazı dosya uygulamaları JSON'u başka bir tür sayar, o yüzden tür süzülmez. */
  const answer = await File.pickFileAsync();
  if (answer.canceled) return null;
  return answer.result.size > MAX ? '' : answer.result.text();
}
