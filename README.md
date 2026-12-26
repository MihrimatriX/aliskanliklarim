# Alışkanlıklarım

Alışkanlık kazanma ve takip uygulaması. React Native (Expo SDK 58) ve TypeScript ile yazıldı. İnternet izni bile istemez: hesap ve sunucu yoktur, bütün kayıt yalnız telefonda durur.

## Hemen dene (Expo Go)

Node.js 22.13 ya da üstü gerekir.

```sh
npm install
npx expo start
```

Telefona Google Play'den Expo Go'yu kur, terminalde çıkan QR kodunu okut. Telefon ve bilgisayar aynı ağda olmalı. Widget'lar ve dosyaya yedek Expo Go'da çalışmaz, onlar için uygulamanın kendisini kurmak gerekir.

## Telefona kur (APK)

Üç yol var, üçü de aynı uygulamayı üretir.

| Yol | Artısı | Eksisi |
|---|---|---|
| GitHub Actions | Bilgisayara hiçbir şey kurulmaz | Projenin bir GitHub deposunda durması gerekir |
| Kendi bilgisayarın | Hesap gerekmez, en hızlı deneme döngüsü | Android Studio ve JDK 17 gerekir |
| EAS Build | Mağaza sürümü için de hazır | Expo hesabı gerekir |

**GitHub Actions:** projeyi bir depoya koy. `.github/workflows/apk.yml` her gönderimde APK'yı derler, dosya çalışmanın sayfasında **Artifacts** altında çıkar.

**Kendi bilgisayarın:**

```sh
npx expo run:android --variant release
```

Windows'ta projeyi `C:\dev\aliskanlik` gibi kısa bir klasöre koy, yoksa derleme uzun yol hatası verebilir ([ayrıntı](https://docs.expo.dev/troubleshooting/windows-long-paths/)).

**EAS Build:**

```sh
npx eas-cli build --platform android --profile telefon
```

İlk iki yolda APK, Expo şablonunun herkese açık deneme anahtarıyla imzalanır. Kendi telefonun için yeterlidir, Google Play'e bununla yüklenmez. Farklı yollarla üretilen APK'ların imzası farklı olabilir. Android böyle bir APK'yı eskisinin üstüne kurmaz, önce eskisini sildirir; silmeden önce uygulamada **Kayıtların ve yedek** bölümünden dosyaya yedek al.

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
| `test` | Kayıt, hesap, gün sınırı ve hatırlatma testleri |

```sh
npm test        # testler
npm run check   # tip denetimi
npx expo start --web   # tarayıcıda bak
```

## Bilmende fayda var

- Uygulama internete çıkamaz: `app.json` içindeki `blockedPermissions`, kütüphanelerin istediği internet iznini kurulum dosyasından çıkarır. `allowBackup: false` olduğu için Android de kaydı Google hesabına yedeklemez. Android 12 ve sonrasında yeni telefona kabloyla ya da doğrudan aktarım yapılırsa kayıt birlikte geçebilir; bu, iki telefon arasında olur.
- Telefon kaybolursa ya da uygulama silinirse kayıt da gider. **Kayıtların ve yedek** bölümü bütün kaydı tek bir JSON dosyasına yazar ve geri yükler. Kayıt biçimi prototip sayfasıyla aynıdır.
- Geliştirirken kurulan uygulama (debug) kodu bilgisayardan ağ üzerinden alır. `npx expo run:android` ile debug sürüm kuracaksan `blockedPermissions` içindeki `INTERNET` ve `ACCESS_NETWORK_STATE` satırlarını geçici olarak kaldır. Expo Go ve `--variant release` bundan etkilenmez.
- Gün, gece yarısında değil ayarlardaki saatte biter.
- Hatırlatmalar önümüzdeki 30 gün için kurulur ve uygulama ya da widget her çalıştığında yenilenir. Bildirim tam saatinde gelsin diye `USE_EXACT_ALARM` izni kullanılır. Play Store bu izni yalnız alarm ve takvim uygulamalarına veriyor; mağazaya çıkarken `app.json` içinden kaldırılması ve izni kullanıcıdan istemek gerekir.
- Bazı telefonlar pil tasarrufu için arka plandaki uygulamaları durdurur. Hatırlatma gelmezse uygulamayı pil ayarlarından kısıtlamasız yap.
- Widget'lar her değişiklikte ve yarım saatte bir yenilenir. Resimleri `assets/widget*.png` içindedir ve yalnız telefonun widget listesinde görünür.
- `app.json` içindeki `app.aliskanliklarim` paket adı mağazaya çıkınca bir daha değiştirilemez.

## Neler denendi, neler denenmedi

1.1.0, derlenen APK ile sanal telefonlarda baştan sona gezildi: Android 7, 8, 10, 12, 13, 14, 15 ve 16; küçük ekran, tablet, büyük yazı (1,3 ve 2 kat), açık ve koyu görünüm.

- **Kayıt:** işaretleme, sayılı hedef, not, mola, gün değişimi, uygulama ve telefon yeniden açılınca kaydın kalması, 1.0.0'ın üstüne kurulunca kaydın, rengin, widget'ın ve hatırlatmaların kalması.
- **Yedek:** telefona dosya yazma, her şeyi silip o dosyadan geri yükleme, bir yıllık ve üç yıllık (30 alışkanlık) kayıtla yükleme.
- **Hatırlatma:** saatinde gelmesi, bildirime dokununca açılması, telefon yeniden başlayınca, uygulama güncellenince ve pil tasarrufu açıkken çalışması. Uygulama ayarlardan zorla durdurulursa Android hatırlatmaları siler; uygulama bir kez açılınca hepsi yeniden kurulur.
- **Widget'lar:** altısının ana ekrana eklenmesi, işaretleme, alışkanlığın ayrıntısına geçiş, gün dönünce yenilenme.
- **İzinler:** kurulum dosyasında internet izni olmadığı ve Android yedeğinin kapalı olduğu.

Gerçek bir telefonda denenmedi. Üreticinin kendi pil tasarrufu (Samsung, Xiaomi gibi), kendi ana ekranı ve günlerce süren kullanım ancak orada görülür. iPhone'da hiç denenmedi, widget'lar yalnız Android içindir.
