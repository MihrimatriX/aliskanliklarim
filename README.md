# Alışkanlıklarım

Alışkanlık kazanma ve takip uygulaması. React Native (Expo SDK 58) ve TypeScript ile yazıldı. İnternet, hesap ve sunucu gerektirmez: bütün kayıt telefonda durur.

## Hemen dene (Expo Go)

Node.js 22.13 ya da üstü gerekir.

```sh
npm install
npx expo start
```

Telefona Google Play'den Expo Go'yu kur, terminalde çıkan QR kodunu okut. Telefon ve bilgisayar aynı ağda olmalı. Widget Expo Go'da görünmez, onun için uygulamanın kendisini kurmak gerekir.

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

İlk iki yolda APK, Expo şablonunun herkese açık deneme anahtarıyla imzalanır. Kendi telefonun için yeterlidir, Google Play'e bununla yüklenmez. Farklı yollarla üretilen APK'ların imzası farklı olabilir. Android böyle bir APK'yı eskisinin üstüne kurmaz, önce eskisini sildirir; silmeden önce Ayarlar'dan yedek al.

## Yapı

| Klasör | İçinde ne var |
|---|---|
| `src/core` | Kayıt biçimi, tarih, bütün hesaplar, hatırlatma planı. React'e bağlı değil |
| `src/store.ts` | Durum ve her değişikliği anında yazan işlemler |
| `src/platform` | SQLite kaydı, bildirimler ve widget bağlantısı. Web karşılıkları yalnız deneme için |
| `src/screens`, `src/sheets`, `src/ui` | Ekranlar, alttan açılan pencereler, ortak parçalar ve grafikler |
| `src/widget` | Android ana ekran widget'ı |
| `test` | Kayıt, hesap, gün sınırı ve hatırlatma testleri |

```sh
npm test        # testler
npm run check   # tip denetimi
npx expo start --web   # tarayıcıda bak
```

## Bilmende fayda var

- Kayıt biçimi prototip sayfasıyla aynıdır. Ayarlar'daki yedek, metin olarak kopyalanır ve geri yüklenir.
- Uygulama hiçbir yere veri göndermez. Telefonda Google yedeklemesi açıksa Android, uygulamanın kaydını da senin Google hesabına yedekler. İstemezsen `app.json` içinde `allowBackup` değerini `false` yap.
- Gün, gece yarısında değil ayarlardaki saatte biter.
- Hatırlatmalar önümüzdeki 30 gün için kurulur ve uygulama ya da widget her çalıştığında yenilenir. Özel "tam saat" izni istenmez, bu yüzden bildirim birkaç dakika gecikebilir.
- Bazı telefonlar pil tasarrufu için arka plandaki uygulamaları durdurur. Hatırlatma gelmezse uygulamayı pil ayarlarından kısıtlamasız yap.
- Widget her değişiklikte ve yarım saatte bir yenilenir.
- `app.json` içindeki `app.aliskanliklarim` paket adı mağazaya çıkınca bir daha değiştirilemez.

## Neler denendi, neler denenmedi

Denendi: hesaplar prototiple karşılaştırıldı, 19 test geçti, bütün ekranlar tarayıcıda 320, 360, 390 ve 820 piksel genişlikte açıldı. Android kodu, telefonun parçaları taklit edilerek baştan sona çalıştırıldı.

Denenmedi: gerçek telefon. Özellikle bildirimlerin zamanında gelmesine, widget'ın görünüşüne ve düğmelerine bak.
