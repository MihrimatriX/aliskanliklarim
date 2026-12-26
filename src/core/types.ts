/**
 * Kayıt biçimi prototip sayfasıyla aynıdır; oradaki "Verimi kopyala" çıktısı
 * uygulamaya olduğu gibi yüklenebilir. Alan eklenir, var olanın anlamı değişmez.
 */

/** "2026-12-26" biçiminde gün. */
export type Day = string;
export type Part = 'sabah' | 'gun' | 'aksam';

/** Belirli bir günden itibaren geçerli olan hedef. */
export type Goal = {
  from: Day;
  /** Haftanın günleri, 0 = Pazartesi. */
  days: number[];
  /** Haftada kaç kez (gün seçilmeden). */
  w?: number;
  /** Günlük sayı hedefi ve birimi. */
  n?: number;
  u?: string;
};

export type Habit = {
  id: string;
  name: string;
  /** Neyin ardından yapılacağı. */
  cue: string;
  /** Kendi nedeni; hatırlatmada da bu yazar. */
  why?: string;
  part: Part;
  /** Hazır simgenin adı ya da "harf:AB". */
  icon?: string;
  start: Day;
  /** Hedefin geçmişi; değişiklik geçmiş günleri etkilemez. */
  hist: Goal[];
  /** Hatırlatma saati, gece yarısından beri dakika. */
  rem?: number;
  /** Sayılı hedefte bir dokunuşun eklediği miktar; yoksa hedefe göre bulunur. */
  step?: number;
  /** Eski kayıtlardan: takibi bırakılmış. */
  done?: unknown;
};

/**
 * Bir günün kaydı:
 * `<id>` 2 yapıldı, 1 biraz, 0 yapılmadı, -1 o gün planda değil
 * `c_<id>` sayılı hedefte ulaşılan sayı
 * `t_<id>` işaretleme saati (dakika), `n_` günün notu
 */
export type DayLog = Record<string, number | string | null | undefined>;
export type Log = Record<Day, DayLog>;
export type Break = { from: Day; to: Day };

export type ColorName = 'yesil' | 'mavi' | 'mor' | 'gul' | 'kiremit' | 'siyah';
export type ModeName = '' | 'acik' | 'koyu';
export type CardName =
  | 'hafta' | 'gidis' | 'gunler' | 'saatler' | 'liste'
  | 'donus' | 'esles' | 'birlikte' | 'duzen' | 'notlar';

export type Look = {
  renk: ColorName;
  mod: ModeName;
  /** Satırda önceki günlerin tikleri. */
  tik: 0 | 1;
  /** 1: elle verilen sıra, 0: günün vaktine göre. */
  sira: 0 | 1;
  /** Liste günün vakitlerine ayrılsın mı. */
  bolum: 0 | 1;
  gizli: CardName[];
};

/** Kişinin kendi bilgileri. Hepsi isteğe bağlıdır ve yalnız telefonda durur. */
export type Me = {
  ad?: string;
  /** Bugün ekranında görünen kendi cümlesi. */
  soz?: string;
  /** Günün vakitlerine verdiği adlar ve hatırlatmanın gelmesini istediği saatler. */
  vakit?: Partial<Record<Part, { ad?: string; saat?: number }>>;
};

export type Plan = {
  id: string;
  /** Günün bittiği saat (0-5). */
  dayEnd: number;
  habits: Habit[];
  look: Look;
  mola: Break[];
  me?: Me;
};

export type Data = { plan: Plan; log: Log };
export type Range = 30 | 90 | 365;
