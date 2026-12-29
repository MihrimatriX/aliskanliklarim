<img src="assets/logo.svg" width="88" alt="">

# Çetele

Android için alışkanlık kazanma ve takip uygulaması. İnternet izni bile istemez: hesap ve sunucu yoktur, bütün kayıt yalnız telefonda durur. Adı çetele tutmaktan gelir: her gün bir çizgi. React Native (Expo SDK 58) ve TypeScript ile yazıldı.

**[Tanıtım sayfası](https://mihrimatrix.github.io/aliskanliklarim/)** · **[Son sürümü indir](https://github.com/MihrimatriX/aliskanliklarim/releases/latest)** · **[Tarayıcıda dene](https://mihrimatrix.github.io/aliskanliklarim/dene/)**

<p>
  <img src="docs/img/bugun-yesil-acik.webp" width="24%" alt="Bugün ekranı">
  <img src="docs/img/takvim-yesil-acik.webp" width="24%" alt="Ay takvimi">
  <img src="docs/img/analiz-yesil-acik.webp" width="24%" alt="Analiz ekranı">
  <img src="docs/img/bugun-mor-koyu.webp" width="24%" alt="Koyu görünüm, mor renk">
</p>

- Belirli günler, haftada birkaç kez ya da günde 8 bardak gibi sayılı hedefler
- Tam saatinde hatırlatma, oranını düşürmeyen mola, kendi seçtiğin gün sonu
- 30 gün, 3 ay ve 1 yıllık analiz
- İşaretlenebilen altı ana ekran widget'ı
- Altı renk, açık ve koyu görünüm, tek dosyaya yedek

## Bilgisayarında dene

Node.js 22.13 ya da üstü gerekir.

```sh
npm install
npm run web      # uygulama tarayıcıda, http://localhost:8081
npm run sayfa    # tanıtım sayfası ve içindeki deneme, http://localhost:8090
```

Tarayıcıda hatırlatma ve widget çalışmaz. Onlar için Android Studio'nun sanal telefonunu (Android 11 ya da üstü) açıp APK'yı penceresine sürükle.

## Telefonda hemen dene (Expo Go)

```sh
npx expo start
```

Telefona Google Play'den Expo Go'yu kur, terminalde çıkan QR kodunu okut. Telefon ve bilgisayar aynı ağda olmalı. Widget'lar ve dosyaya yedek Expo Go'da çalışmaz, onlar için uygulamanın kendisini kurmak gerekir.

## Telefona kur (APK)

Üç yol var, üçü de aynı uygulamayı üretir.

| Yol | Artısı | Eksisi |
|---|---|---|
| GitHub Actions | Bilgisayara hiçbir şey kurulmaz | Depo özelken ayda 2.000 ücretsiz dakikası var, biterse ay sonuna kadar çalışmaz |
| Kendi bilgisayarın | Hesap gerekmez, en hızlı deneme döngüsü | Android Studio ve JDK 17 gerekir |
| EAS Build | Mağaza sürümü için de hazır | Expo hesabı gerekir |

**GitHub Actions:** `.github/workflows/apk.yml` main'e her gönderimde APK'yı derler, dosya çalışmanın sayfasında **Artifacts** altında çıkar. Başka bir dalın APK'sı için Actions sekmesinde **APK ve sürüm** işini o dalı seçerek elle çalıştır.

**Kendi bilgisayarın:**

```sh
npm run yayinla -- --yalniz-derle        # dist/aliskanliklarim.apk dosyasını üretir
npx expo run:android --variant release   # bağlı telefona ya da açık sanal telefona doğrudan kurar
```

Windows'ta uzun klasör yolları derlemeyi durdurmasın diye `app.config.js` dosya adlarını kısalttırır. Yine de uzun yol hatası çıkarsa projeyi `C:\dev\aliskanlik` gibi kısa bir klasöre koy.

**EAS Build:**

```sh
npx eas-cli build --platform android --profile telefon
```

İlk iki yolda APK, Expo şablonunun herkese açık deneme anahtarıyla imzalanır. Kendi telefonun için yeterlidir, Google Play'e bununla yüklenmez. Farklı yollarla üretilen APK'ların imzası farklı olabilir. Android böyle bir APK'yı eskisinin üstüne kurmaz, önce eskisini sildirir; silmeden önce uygulamada **Kayıtların ve yedek** bölümünden dosyaya yedek al.

## Sürüm çıkarma

```sh
npm run surum -- patch   # ya da minor, major, 1.4.0
```

Bu komut `package.json`, `package-lock.json` ve `app.json` içindeki sürümü birlikte artırır, Android'in `versionCode` sayısını da bir ilerletir. Değişiklik main'e girince GitHub testleri çalıştırır, APK'yı derler, `v1.2.3` etiketini açar ve APK'yı değişiklik listesiyle birlikte **Releases** altında yayınlar. Sürüm artmadıysa yalnız APK derlenir, yeni sürüm çıkmaz.

GitHub'ın ücretsiz dakikaları bittiyse aynı işi kendi bilgisayarın yapar, main'in son halindeyken:

```sh
npm run yayinla
```

Android SDK, JDK 17 ve oturumu açık [GitHub CLI](https://cli.github.com) gerekir. İki yol da aynı anahtarla imzalar, birinin APK'sı öbürünün üstüne kurulur. Sürüm bir yoldan çıktıysa öbürü onu yeniden yayınlamaz.

Tanıtım sayfası da main'e girince `.github/workflows/pages.yml` ile kendiliğinden yenilenir.

## Yapı

| Klasör | İçinde ne var |
|---|---|
| `src/core` | Kayıt biçimi, tarih, bütün hesaplar, hatırlatma planı. React'e bağlı değil |
| `src/store.ts` | Durum ve her değişikliği anında yazan işlemler |
| `src/platform` | SQLite kaydı, bildirimler, yedek dosyası ve widget bağlantısı. Web karşılıkları yalnız deneme için |
| `src/screens`, `src/sheets`, `src/ui` | Ekranlar, alttan açılan pencereler, ortak parçalar ve grafikler |
| `src/widget` | Android ana ekran widget'ları: çizimleri, uygulamadaki galerisi ve seçim ekranı |
| `modules/dosya` | Yedeği kişinin seçtiği yere yazan küçük Kotlin parçası. `expo-intent-launcher` 58.0.3 seçilen dosyanın adresini bozuk döndürdüğü için yazıldı |
| `patches` | Widget kütüphanesine küçük düzeltme: telefon widget'ın boyutunu birkaç nokta farklı bildirdiğinde ilk dokunuş boşa gitmesin. `npm install` kendisi uygular |
| `docs` | Tanıtım sayfası ve gizlilik metni |
| `araclar` | Sürüm artırma, bilgisayardan yayınlama ve tanıtım sayfasını derleme betikleri |
| `test` | Kayıt, hesap, gün sınırı ve hatırlatma testleri |

```sh
npm test        # testler
npm run check   # tip denetimi
```

`package.json` içindeki `overrides`, Expo ve `react-native-svg` paketlerinin getirdiği, güvenlik açığı bulunan eski `css-select` ve `minimatch` sürümlerini yenisiyle değiştirir. Bu paketler kendi sürümlerini yükseltince kaldırılabilir. Expo paketlerini `npx expo install --fix` ile güncelle; React Native, React ve TypeScript sürümünü Expo SDK belirler.

## Bilmende fayda var

- Uygulama internete çıkamaz: `app.json` içindeki `blockedPermissions`, kütüphanelerin istediği internet iznini kurulum dosyasından çıkarır. Aynı liste, kullanılmayan simge rozeti ve Play yükleme kaynağı izinlerini de çıkarır. `allowBackup: false` olduğu için Android de kaydı Google hesabına yedeklemez. Android 12 ve sonrasında yeni telefona kabloyla ya da doğrudan aktarım yapılırsa kayıt birlikte geçebilir; bu, iki telefon arasında olur.
- Telefon kaybolursa ya da uygulama silinirse kayıt da gider. **Kayıtların ve yedek** bölümü bütün kaydı tek bir JSON dosyasına yazar ve geri yükler. Kayıt biçimi prototip sayfasıyla aynıdır.
- Geliştirirken kurulan uygulama (debug) kodu bilgisayardan ağ üzerinden alır. `npx expo run:android` ile debug sürüm kuracaksan `blockedPermissions` içindeki `INTERNET` ve `ACCESS_NETWORK_STATE` satırlarını geçici olarak kaldır. Expo Go ve `--variant release` bundan etkilenmez.
- Gün, gece yarısında değil ayarlardaki saatte biter.
- Hatırlatmalar önümüzdeki 30 gün için kurulur ve uygulama ya da widget her çalıştığında yenilenir. Bildirim tam saatinde gelsin diye `USE_EXACT_ALARM` izni kullanılır. Play Store bu izni yalnız alarm ve takvim uygulamalarına veriyor; mağazaya çıkarken `app.json` içinden kaldırılması ve izni kullanıcıdan istemek gerekir.
- Bazı telefonlar pil tasarrufu için arka plandaki uygulamaları durdurur. Hatırlatma gelmezse uygulamayı pil ayarlarından kısıtlamasız yap.
- Widget'lar her değişiklikte ve yarım saatte bir yenilenir. Resimleri `assets/widget*.png` içindedir ve yalnız telefonun widget listesinde görünür.
- Uygulamanın adı 1.2.0'a kadar Alışkanlıklarım'dı. Depo, APK dosyası ve `app.json` içindeki `app.aliskanliklarim` paket adı aynı kaldı; paket adı değişseydi yeni sürüm eskisinin üstüne kurulmaz, kayıtlar taşınmazdı.
- Logonun kaynağı `assets/logo.svg`. `assets` içindeki simge, açılış ve bildirim resimleri aynı çizimden üretildi.

## Neler denendi, neler denenmedi

1.2.3'ün 1.2.2'den tek farkı, telefonun yazısı büyütülünce başlıkların satır yüksekliği. Sanal telefonlarda ikisi birlikte Android 7'den 16'ya kadar, 9 ve 11 dışında denendi:

| Sürüm | Denendiği yer |
|---|---|
| 1.2.3 | Android 8, 10 ve 14; Android 16'da küçük ekran. Android 14'te 1.2.2'nin üstüne kuruldu. |
| 1.2.2 | Android 7, 12, 13 ve 15, Android 14'te küçük ekran, Android 16 tablet. Ayrıca gerçek bir Samsung Galaxy S22 (Android 16). |

1.2.3 gerçek telefonda henüz denenmedi.

1.2.4'te uygulamanın kodu 1.2.3 ile aynıdır, yalnız tanıtım sayfası yenilendi. Ayrıca telefonda denenmedi.

- **Kayıt:** işaretleme, sayılı hedef, not, mola, gün değişimi, uygulama ve telefon yeniden açılınca kaydın kalması, 1.0.0'ın üstüne kurulunca kaydın, rengin, widget'ın ve hatırlatmaların kalması.
- **Yedek:** telefona dosya yazma, her şeyi silip o dosyadan geri yükleme, bir yıllık ve üç yıllık (30 alışkanlık) kayıtla yükleme.
- **Hatırlatma:** saatinde gelmesi, bildirime dokununca açılması, telefon yeniden başlayınca, uygulama güncellenince ve pil tasarrufu açıkken çalışması. Uygulama ayarlardan zorla durdurulursa Android hatırlatmaları siler; uygulama bir kez açılınca hepsi yeniden kurulur.
- **Widget'lar:** altısının ana ekrana eklenmesi, işaretleme, alışkanlığın ayrıntısına geçiş, gün dönünce yenilenme.
- **İzinler:** kurulum dosyasında internet izni olmadığı ve Android yedeğinin kapalı olduğu.
- **Büyük yazı:** telefonun yazısı 1,3, 1,5, 1,8 ve 2 kat iken başlıkların kesilmediği. 1,3 ve 2 katta küçük ekranda ana sayfalar, pencereler ve widget'lar gezildi.
- **Gerçek telefon:**
  - 1.1.0'dan 1.2.2'ye kadar her sürüm bir öncekinin üstüne kurulunca kaydın, hatırlatmaların ve widget'ın uygulama açılmadan kalması.
  - Bildirimin saatinde gelmesi ve dokununca uygulamayı açması; pil tasarrufu açık ve telefon uykudayken de saatinde gelmesi.
  - Telefon yeniden başlayınca hatırlatmaların ve widget'ın kalması, hatırlatmanın uygulama açılmadan gelmesi.
  - Altı widget'ın eklenmesi, widget'tan işaretleme, zorla durdurup açma, mola, dosyaya yedek, her şeyi silip geri yükleme.
  - Üç yıllık kayıtla (30 alışkanlık) açılış ve kaydırma, 1,3 ve 2 kat yazı, Samsung klavyesi açıkken pencereler, açık ve koyu görünüm.

Gerçek telefon günlerce izlenmedi; Samsung uzun süre açılmayan uygulamaları uyutabilir, bunun hatırlatmaları geciktirip geciktirmediği ancak kullandıkça görülür. Başka markada denenmedi. iPhone'da hiç denenmedi, widget'lar yalnız Android içindir.

## Lisans

[MIT](LICENSE). Figtree yazı tipi [SIL Open Font License](docs/yazi/OFL.txt) ile dağıtılır.
