# UMTennis Mobile

React Native 0.88, Expo SDK 58 ve TypeScript ile iOS ve Android uygulaması. Kod, fontlar, marka görselleri ve senaryo verileri bu dizinde bağımsızdır. Çalıştırmak için web veya Python servisi kurmak gerekmez.

[Test raporu ve ekran görüntüleri](TESTS.md) · [Görsel kaynakları](ART.md)

## Geçmiş maçlar · 1.3.0

| Açık tema | Koyu tema |
|---|---|
| ![Açık tema](screenshots/v130-closed.png) | ![Koyu tema](screenshots/v130-filtered.png) |

Sonuçlar turnuvaya, sezona ve zemine göre gruplanır. Model sütununda her oyuncunun maç öncesi kazanma olasılığı, Set sütununda kazandığı set sayısı gösterilir. Renkli yüzde modelin seçimini, kalın isim gerçek kazananı belirtir. Sağdaki simge tahminin doğru, yanlış veya geçersiz olduğunu gösterir. RET çekilme, DQ diskalifiye anlamına gelir.

Turnuva başlığına dokununca o turnuvanın maçları gizlenir. Yeniden dokununca açılır. Maç satırları sabittir. Bir turnuvayı kapatmak isabet oranını değiştirmez.

Yaklaşan ve geçmiş maçlarda birden fazla turnuva ve tur seçilebilir. Örneğin Paris ve Stockholm ile final ve yarı final seçilirse iki turnuvadaki final ve yarı final maçları gösterilir. Etiketlerdeki çarpı tek bir seçimi, filtreleri temizle düğmesi tüm seçimleri kaldırır. Saatler seçili saat dilimine göre gösterilir. Filtreler ve arama, listedeki maçlarla birlikte üstteki performans özetini de günceller. Kaynak yalnızca toplam set sayılarını sağlar.

## Görünüm ve maç analizi

Ayarlar ekranında Sistem, Açık veya Koyu seçilebilir. İlk açılışta cihazın görünümü izlenir. Tercih, dil ve favorilerle birlikte cihazda tutulur.

Maç analizinde sıralar # ile gösterilir. ATP, genel Elo ve zemin Elo sıralamasında küçük sayı öndedir. Puanlarda ve kazanılan maç sayılarında uzun çubuk yüksek değeri, yüzdelerde tam uzunluk %100'ü ifade eder. Avantajlı değer iki punto büyük, kalın ve yeşil gösterilir. Çift hata çubuğunun uzunluğu hata sayısını gösterir. Daha az hata avantajlıdır. Eşitlikte veya eksik veride iki taraf da nötr görünür. Ekran okuyucu avantajı sesli bildirir.

Her iki temada da seçili favoriler parlak yeşil, maç kalitesi yıldızı altın rengindedir. Maç kalitesi açık temada açık gri zeminde gösterilir. Sıralama sekmesine yeniden dokununca aynı listenin başına dönülür. Yıllık isabet grafiğinde kılavuz çizgileri 0,2 yüzde puanı aralıklıdır.

209 oyuncu görseli çevrimdışı kullanılabilir. Fotoğraf seçiminde önce senaryoya uygun arşiv kaydı, ardından oyuncunun genel portresi ve mevcut sunucudaki alternatifler denenir. Kaynakta fotoğrafı olmayan oyuncuların baş harfleri gösterilir. Senaryo sezonu, arşiv fotoğrafının çekildiği yıldan farklı olabilir.

## Başlangıç

GitHub deposunu ilk kez indirirken aşağıdaki komutu kullanabilirsiniz.

```sh
git clone https://github.com/umutaylcn/UMTennis-mobile.git
cd UMTennis-mobile
```

Node.js 24 ve npm ile uygulamanın kök dizininde çalışın.

```sh
npm ci
npm start
```

Expo Go'nun SDK 58 destekleyen sürümünde QR kodunu açın. Yerel Android geliştirme derlemesi için Android Studio SDK, JDK 21 ve çalışan bir emülatör ile `npm run android` kullanılabilir. iOS simülatörü için macOS ve Xcode ile `npm run ios` çalıştırın. Android test APK'sı Metro gerektirmez.

Bu bilgisayarda bağımlılıklar zaten kuruluysa uygulamanın kök dizininde `node node_modules/expo/bin/cli start` komutu da kullanılabilir. Windows'taki uzun dosya yolları için APK oluştururken aşağıdaki PowerShell betiğini tercih edin.

## Doğrulama

```sh
npm run check
npm run lint
npm test
npx tsx tests/live.ts
npx expo-doctor
npx expo export --platform android --platform ios --max-workers 2
```

Birim testleri sabit verilerle ve çevrimdışı çalışır. `tests/live.ts` üç genel HTTPS kaynağına salt okunur istek yapar. `expo export` platformların JavaScript ve görsellerini paketler. iOS cihazında çalıştırma ve imzalama ayrı adımlardır.

Windows'ta yerel test paketi için PowerShell'de `./scripts/test-apk.ps1` çalıştırın. Script gerekirse Android projesini oluşturur ve Windows dosya yollarını kısaltan Gradle ayarını uygular. Hedef dosya `artifacts/UMTennis-test.apk`. ARM64 ve x86_64 içerir. Expo şablonunun geliştirme imzası yalnızca yerel test içindir.

## Veri akışı

- `src/services/feed.ts` yalnızca https://prediction.umtennis.workers.dev üzerindeki `/data/upcoming.json`, `/data/previous.json` ve `/data/elo-archive.json` dosyalarını kullanır. Aynı alan adındaki oyuncu fotoğrafları ihtiyaç halinde yüklenir.
- Veri doğrulaması Zod ile yapılır. Son geçerli yanıt cihazda tutulur. Uygulama açıkken fikstür dakikada bir, arşivler gerektiğinde yenilenir. Listeyi aşağı çekerek yenilemek mümkündür.
- Maç detayları yayımlanan tahminlerden gelir. Sunucudaki Elo, tahmin, güven ve maç kalitesi değerleri korunur. İstatistik arşivi Laver Cup'ı dışarıda bırakır. Diskalifiye geçersizdir ve isabet paydasına girmez. Yarıda bırakılan maçlarda kayıttaki sonuç esas alınır.
- `src/data/prime.json` tarihsel Showroom seçkisidir. Bu dokuz kurgu eşleşme, takvim ve model metrikleri uygulamada sürümlenir. Web bunları değiştirdiğinde mobil içerik ayrı güncellenir. Mevcut takvim 2027 tarihlerini kapsar.
- Tercihler, favoriler ve kayıtlı analizler cihazdadır. Kullanıcı hesabı, bildirim altyapısı, harici takip veya API anahtarı gerekmez.

## Kaynaklar

UMTennis web ve ML kaynakları Umut Ali Yalçın'a aittir. Tarihsel ATP verileri [Jeff Sackmann](https://github.com/JeffSackmann/tennis_atp) ve [Aneeshers arşivinden](https://github.com/Aneeshers/tennis-sackmann-archive) gelir. Projenin veri notlarında [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) belirtilir. Kaynak kod lisansı veri ve portrelerin kullanımını kapsamaz.

Oyuncu görselleri mevcut UMTennis kaynaklarından alınan, arka planı temizlenmiş ve mobil kullanım için boyutlandırılmış fotoğraflardır. [Fotoğraf kaynakları](PLAYER_PHOTO_SOURCES.md), [ek fotoğraf atıfları](PHOTO_CREDITS.md) ve uygulama içindeki katkılar bölümüne bakın. Mağaza yayını öncesinde veri, oyuncu görselleri ve atıflar ayrıca incelenmelidir. [Görsel üretim kaydı](ART.md).

Tahminler olasılıksaldır. Sonuç garantisi veya bahis tavsiyesi verilmez.

