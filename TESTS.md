# UMTennis mobil doğrulama raporu

## 1.4.0 · Dikey kaydırmada daralan oyuncu kartı

26 Aralık 2026'da Android 14 emülatöründe iki tema ve iki ekran boyutu kontrol edildi.

- 390 × 844 açık temada Jannik Sinner'ın Genel Bakış sekmesinde aşağı inildi. Sağa sola geçişte [Maçlar ekranında](screenshots/profile-collapsed-light.png) isim sabit kaldı. İsme dokununca [fotoğraf ve Elo geri geldi](screenshots/profile-expanded-light.png), Maçlar sekmesi açık kaldı. Fotoğrafın üzerinden yukarı sürükleyerek kartı daraltma ve listeyi başa kaydırarak geri getirme de denendi.
- 320 × 568 koyu temada [Alejandro Davidovich Fokina](screenshots/profile-collapsed-dark.png) tek satırda ortalandı. Genel Bakış'tan doğrudan Elo'ya geçerken kart dar kalmaya devam etti. İsme dokununca Elo ekranının başına dönüldü.
- 64 test geçti. Expo Go'nun iOS paketi HTTP 200 ile alındı. Fiziksel iPhone testi yapılmadı. Android emülatöründe sistem arayüzü açılışta yanıt süresi uyarıları verdi. Görsel kontroller sistem arayüzü yeniden başladıktan sonra tamamlandı.

## 1.4.0 · Sabit oyuncu kartı ve açık tema

26 Aralık 2026'da Android 14 emülatöründe kontrol edildi.

- 390 × 844 ekranda Jannik Sinner’ın fotoğrafı, adı ve Elo puanını içeren 708 × 432 piksellik alan, Genel Bakış ekranında, [kaydırma sırasında](screenshots/profile-swipe-mid.png), [Maçlar sekmesinde](screenshots/profile-pinned-matches.png) ve geri dönüldüğünde birebir aynıydı. Geçişi hem fotoğraftan hem içerik alanından başlatmak mümkün.
- [320 × 568 ekranda](screenshots/profile-pinned-small.png) Alejandro Davidovich Fokina’nın adı, Elo bilgileri ve filtrelerin altındaki ilk maçın skoru birlikte göründü. Maçlar listesinde aşağı kaydırıp Elo sekmesine dokunduktan sonra Maçlar sekmesine dönüldüğünde kaydırma konumu korundu.
- [Açık temanın alt menüsünde](screenshots/navigation-mint-light.png) yeşil geçiş güçlendirildi. Koyu tema paleti değişmedi.
- 62 test, TypeScript, ESLint ve her iki APK'nın imza kontrolü geçti. Expo Go için iOS paketi HTTP 200 ile alındı. Fiziksel iPhone'da bu sürüm denenmedi.

## 1.4.0 · Telefonun güvenli alanına uyarlanan başlık ve alt menü

26 Aralık 2026'da Android 14 emülatöründe [320 × 568 koyu ve kaydırılmış](screenshots/navigation-320-dark.png), [360 × 800 üç düğmeli](screenshots/navigation-360-buttons.png), [390 × 844 açık](screenshots/navigation-390-light.png) ve [430 × 932 hareketle gezinme](screenshots/navigation-430-gestures.png) görünümleri kontrol edildi. Başlık ve alt menüdeki simgeler sistem çubuklarından ayrı kaldı.

- Üstte 47, altta 34 puan ayıran 390 × 844 boyutlu örnekte uygulamanın başlık satırı 60'tan 48'e, sekme satırı 66'dan 50'ye indi. Sistem alanları aynı kaldı. Fikstürün satır yüksekliği de yeni ölçülere göre hesaplanıyor.
- 62 test, TypeScript ve ESLint geçti. Çentik, geniş durum çubuğu, yatay ekran ve tablet için ölçü hesapları birim testlerinde denetlendi. Expo Go için iOS paketi HTTP 200 ile alındı. Değişiklik sonrasında fiziksel iPhone testi yapılmadı.
- Emülatörde ilk başlatmalardan birinde uygulama yanıt süresi uyarısı verdi. Yeniden başlatmada ana ekran 12,5 saniyede görüntülendi. Bu süre emülatöre ait. Gerçek cihaz açılış süresi ölçülmedi.

## 1.4.0 · Oyuncu geçmişi ve profil sekmeleri

Android 14 emülatöründe Rafael Nadal profili açıldı. Genel Bakış, Maçlar, İstatistikler ve Elo arasında sola kaydırarak ilerleme ve sağa kaydırarak geri dönme denendi.

- Beş turnuva sınırının kaldırılmasıyla Nadal profilindeki 14 maç 1.272'ye çıktı. Arşivde 654 sert, 516 toprak, 96 çim ve 6 halı kort maçı var.
- [2008 sezonu](screenshots/nadal-2008-stats.png) seçilince 90 maç ve çimde 12 galibiyet göründü. Maçlar sekmesine kaydırınca sezon seçimi korundu. [Çim filtresi](screenshots/nadal-2008-grass.png) 12 kayıt gösterdi. İlk sıradaki Wimbledon finalinin skoru Nadal açısından 3–2 idi.
- Testler 2.419 oyuncunun kayıtlarını ayrı ayrı açıyor ve zeminlere göre ayrılan maçların toplamını denetliyor. Arşivdeki 106.468 karşılaşma iki oyuncu açısından toplam 212.936 kayıt oluşturuyor.
- Geçmiş karşılaşmaların kapsamı projedeki tekler arşiviyle sınırlı. Canlı tahminlerin isabet oranı yalnızca yayımlanan sonuçlardan hesaplanıyor. Kontrolde 411 tahminden 267'si doğru çıktı.

## 1.4.0 · Elo oyuncu kimlikleri ve sonuçlardan maç istatistiklerine geçiş

21 Aralık 2026'da Android 14 emülatöründe demo uygulamasıyla kontrol edildi.

- [Alcaraz–Shelton yarı finali](screenshots/results-shelton.png) sonuç listesindeki oyuncu sırasıyla açıldı. Alcaraz açısından setler 3–6, 6–3, 7–6 ve ace sayıları 12–14 olarak göründü. Shelton'ın fotoğrafına dokununca kendi profili açıldı. Geri dönüşte maç ekranı ve liste konumu korundu.
- [320 × 568 koyu görünümde final](screenshots/results-final-small.png) ve [aynı maçın istatistikleri](screenshots/results-comparison-small.png) incelendi. 390 × 844 açık görünümde de skor ve karşılaştırma yönü doğrulandı. Emülatör açılırken Android sistem arayüzü yanıt süresi uyarısı verdi. Fiziksel cihaz testi yapılmadı.
- Canlı sonuç dosyası test verisiyle birebir aynıydı. Laver Cup hariç 412 sonuçtan 411'inde setler ve en az bir istatistik eşleşti. Diskalifiye kaydı sayısal istatistiklerle doldurulmadı.
- [Arşiv çıktısı düzeltmesi](https://github.com/umutaylcn/umtennis-api/commit/44872b2514a3e9521222f54c5f8de6c480d4e34d) sonrasında 404 güncel kayıt değişmedi. Genel zirve listesi 2.354 kayıttan 2.376 kayda çıktı. [Ben Shelton](screenshots/elo-shelton-restored.png) ve Bryan Shelton ayrı görünüyor. Dört kategoride ve 37 sezonda mobilin eski kaynağa uyguladığı düzeltme ile yerel arşiv çıktısı oyuncu adına göre sıralandığında aynıydı.
- 56 mobil testi, 15 arşiv, oyuncu eşleştirme ve geçmiş sonuç testi, TypeScript ve ESLint geçti.
- Android test ve demo paketleri için imza ve hizalama kontrolleri geçti. iOS Hermes paketi üretildi. Örnek fikstürün yalnızca demo paketinde bulunduğu kaynak haritalarından doğrulandı.

## 1.4.0 · Maçtan oyuncu profiline geçiş ve turnuva geçmişi

20 Aralık 2026'da Android 14 emülatöründe demo uygulamasıyla kontrol edildi.

- [Maç analizinde](screenshots/profile-entry.png) sol ve sağ taraftaki portrelerle altlarındaki isimler doğru oyuncunun profiline gitti. [Shelton’ın özetinde](screenshots/profile-overview.png) Turin yarı finali, [Fritz’in profilinde](screenshots/profile-champion.png) Stockholm şampiyonluğu göründü.
- [Turin yarı finali](screenshots/profile-comparison.png) Shelton açısından 6–3, 3–6, 6–7 ve 14–12 ace gösterdi. Rakibine dokununca Carlos Alcaraz açıldı. Turin’deki üç grup maçında da set ve servis bilgileri doğrulandı.
- [İstatistikler](screenshots/profile-statistics.png) 66 kayıtlı maçta 47 galibiyet ve 19 mağlubiyet gösterdi. [320 × 568 ekranda](screenshots/profile-small.png) sekmeler tek satırda kaldı. [Toprak kort filtresi](screenshots/profile-clay-small.png) 13 maç döndürdü. 390 × 844 ve 320 × 568 boyutları ile açık ve koyu görünüm kontrol edildi.
- Canlı Elo dosyası ile webdeki kopyanın içerikleri eşleşti. Bryan Shelton’ın 1993 zirvesi Ben Shelton’a aktarılmadı. [En yüksek sezon kaydı](screenshots/profile-season-records.png) ayrı başlıkta gösterildi. Canlı kaynak gerçek bir zirve sağladığında bu değerin öncelik kazandığı birim testinde doğrulandı.
- 52 test, TypeScript, ESLint ve her iki Android paketinin imza ve hizalama kontrolleri geçti. Android sistem arayüzü başlatma sırasında gecikti. Test cihazı yeniden başlatıldı. Fiziksel cihaz veya iOS simülatörü kullanılmadı.
- 21 Aralık 2026'da iOS için Expo ve Hermes paketleme kontrolü 2.295 modülle tamamlandı. Bu kontrol imzalı bir iOS uygulaması üretmez.

## 1.4.0 · Sıralamada favoriler ve zeminsiz yıldızlar

20 Aralık 2026'da Android 14 emülatöründe 390 × 844 boyutunda demo paketiyle kontrol edildi.

- [Açık](screenshots/favorite-rankings-light.png) ve [koyu](screenshots/favorite-rankings-dark.png) temada Sinner'ın podyum fotoğrafında yıldız, dördüncü sıradaki Djokovic'in adının yanında yıldız ve satırın sol kenarında ışık göründü. [Tüm zamanların zirvesine](screenshots/favorite-rankings-peaks.png) geçince yıldız Djokovic'in fotoğrafına taşındı. Profilinden geçici favoriyi kaldırınca yalnızca Sinner işaretli kaldı.
- [Maçlar](screenshots/favorite-plain-matches.png) ve [sonuçlar](screenshots/favorite-plain-results.png) aynı yıldızı yuvarlak zemin olmadan gösterdi.
- 47 birim testi, TypeScript, ESLint, demo ve canlı Android paketlerinin imza ve hizalama kontrolleri geçti. Canlı pakette demo maçları yok. Android sistem arayüzü açılışta yanıt süresi uyarısı verdi. Bu turda fiziksel cihaz veya iOS testi yapılmadı.

## 1.4.0 · Maç ve sonuç listelerinde favori işaretleri

20 Aralık 2026'da Android 14 emülatörünün demo paketiyle kontrol edildi.

- [Tek favoride](screenshots/favorite-star-match.png) Sinner'ın portresindeki yıldız ve sol kenar ışığı birlikte göründü. Alcaraz da eklenince [iki portrede ve iki kenarda](screenshots/favorite-star-both.png) işaretler göründü. [320 × 568 boyutunda](screenshots/favorite-star-small.png) yıldızlar yüzleri kapatmadı.
- [Sonuç listesinde](screenshots/favorite-star-results.png) Alcaraz birinci ve ikinci sırada göründüğü maçlarda adının yanında yıldız taşıdı. Eşleşen maçların sol kenarı aydınlandı. Tam arşiv 412 kayıt, 411 geçerli tahmin ve 267 doğru tahmin gösterdi.
- [320 × 568 sonuç listesinde](screenshots/favorite-star-results-small.png) yıldız tarih ile isim arasındaki ayırıcıya taşındı. Carlos Alcaraz tek satırda kaldı. 46 birim testi, TypeScript, ESLint ve her iki Android paketinin imza ve hizalama kontrolleri geçti.
- İki listede de aynı favori kaydı kullanılıyor. Testler ad normalizasyonu, oyuncuların yer değiştirmesi, tek ve çift favori ile favori filtresinin işaretli maçlarla uyuşmasını kapsıyor.
- Emülatör açılırken Android sistem arayüzü yanıt süresi uyarısı verdi. Bu turda iOS veya fiziksel cihaz testi yapılmadı.

## 1.4.0 · 2026 portreleri ve favori maçları

20 Aralık 2026'da Android 14 emülatöründe 390 × 844 boyutunda demo paketiyle kontrol edildi.

- Sinner ve Alcaraz için 2026 sezonuna ayrılan Paris 2025 fotoğrafları [maç analizinde](screenshots/tour-match.png), [Elo podyumunda](screenshots/tour-podium.png) ve oyuncu profillerinde ([Sinner](screenshots/tour-sinner.png), [Alcaraz](screenshots/tour-alcaraz.png)) doğrulandı. Diğer oyuncuların mevcut öncelik sırası korundu.
- Favori işareti için kartın dışındaki 13 birimlik alanda 3 birim genişliğinde bir çizgi kullanıldı. Fotoğrafın konumu ve kartın zemin rengi favori durumuna bağlı değil.
- Başlık ve alt çubuk her temada aynı yatay renk geçişini kullanıyor. Alt çubuktaki seçili sekme, küçültme ve kaydırma davranışları korundu.
- [Açık temada](screenshots/edge-light.png) yalnızca Sinner, [koyu temada](screenshots/edge-dark.png) her iki oyuncu favoriyken ekran kenarları kontrol edildi. İlk uygulamada Android yalnızca çizgiyi gösterdi. İki doğrusal renk geçişiyle düzeltildikten sonra ekran görüntülerinde parlaklığın kenardan karta doğru azaldığı ölçüldü. Alcaraz favorilerden çıkarıldığında yalnızca soldaki işaret kaldı.
- 45 birim testi, TypeScript, ESLint, Android imza ve hizalama kontrolleri geçti. Örnek fikstürün yalnızca demoda yer aldığı doğrulandı.
- Test sırasında Android sistem arayüzü yanıt süresi uyarısı verdi. İlk kurulum zaman aşımına uğradı ve tam kurulumla tekrarlandı. Fiziksel telefon ve iOS denemesi yapılmadı.

## 1.4.0 · Ortak başlık ve tutarlı filtreler

20 Aralık 2026'da Android 14 emülatöründe 390 × 844 boyutunda demo paketiyle kontrol edildi.

- [İngilizce](screenshots/filters-en.png) ve [Türkçe](screenshots/filters-tr.png) başlıklar uygulamanın diliyle eşleşti. Emülatörün sistem dili İngilizceydi. Altı dilin harf dönüşümleri ayrıca birim testinden geçti.
- [Sonuçlar filtrelerinde](screenshots/results-options.png) turnuva, zemin, tur ve güven sırası doğrulandı. [Turin seçildiğinde](screenshots/results-turin.png) yalnızca sert kort, F, SF, RR ve doğru tahmin seçeneği kaldı. Uygulama sonrası 14 maçın 14'ü doğru göründü.
- [Maçlar](screenshots/shared-header.png), [kaydırma ortası](screenshots/shared-swipe.png) ve [Sonuçlar](screenshots/results-header.png) görüntülerinde durum çubuğunun altındaki 780 × 120 piksellik başlık birebir aynıydı. Daraltılmış başlıkla Sıralama'ya geçiş de kontrol edildi.
- 43 test, TypeScript, ESLint ve her iki Android paketinin imza ve hizalama kontrolleri geçti. Emülatör başlangıcında Quickstep ve Android sistem arayüzü yanıt süresi uyarısı verdi. Fiziksel cihaz, iOS ve kare hızı ölçümü bu turda denenmedi.

## 1.4.0 · Fikstüre bağlı filtreler ve sezon seçimi

20 Aralık 2026'da Android 14 emülatöründe 320 × 568 boyutunda kontrol edildi.

- [Tur listesi](screenshots/round-filters.png) 390 × 844 boyutunda finalden başlayarak tek satırda göründü.
- [Toprak kort](screenshots/available-clay.png) seçilince Wimbledon seçeneklerden çıktı ve 9 maç kaldı. Aynı anda final ve çeyrek final seçilince Roland Garros ve Rome göründü. Uygula düğmesi 3 maç gösterdi.
- [Sezon panelindeki](screenshots/season-grid.png) 37 yıl kaydırmadan göründü. 1990 seçilince arşiv sıralaması açıldı. Bu sezondaki ilk üç oyuncunun portreleri bulunmadığından baş harfleri gösterildi. Uygulama yılları doğrudan Elo arşivinden okuyor.
- [Dar maç kartında](screenshots/favorite-small.png) yıldızın yüzü kapatmaması için konumu ayarlandı. Favori uygulama yeniden açıldığında da işaretliydi.
- 40 test geçti. Ek kontroller takvim günü, turnuva, zemin, tur, arama, favori ve güven aralığı seçimlerini kapsıyor.

## 1.4.0 · Uzun soyadları, favoriler ve portreler

20 Aralık 2026'da Android 14 emülatöründeki demo fikstürü kullanıldı.

- 320 × 568 boyutunda [Stuttgart maçlarında](screenshots/names-stuttgart.png) Shapovalov, Griekspoor ve Rinderknech tek satırda kaldı. [Rotterdam maçlarında](screenshots/names-compact.png) Auger-Aliassime tireden ayrıldı. İsimler boş alanı paylaşırken yüzdeler aynı hizada kaldı.
- 390 × 844 boyutunda [podyumdan](screenshots/larger-podium.png) [oyuncu profiline](screenshots/larger-profile.png) geçildi. Sinner favorilere eklenince [yaklaşan maçında](screenshots/favorite-fixture.png) portresinin yanında yeşil yıldız göründü. Maç kalitesini gösteren altın yıldız yerinde kaldı.
- 38 birim testi, TypeScript ve ESLint kontrolleri geçti. 28 demo maçındaki isimlerin yazı ölçeği %100 ve %160 iken yalnızca boşluk ve tireden ayrıldığı, paketli portrelerin iki yönde de yüz odağını koruduğu sınandı.
- Emülatörün Android sistem arayüzü başlangıçta yanıt süresi uyarısı verdi. Bu turda fiziksel cihaz veya iOS denemesi yapılmadı.

## 1.4.0 · Oyuncu baş harfleri ve sade alt çubuk

20 Aralık 2026'da Android 14 emülatöründe demo paketiyle kontrol edildi.

- [Normal görünümde](screenshots/initials-full.png) seçili sekmenin yuvarlatılmış zemini korundu. [Küçük görünümde](screenshots/initials-compact.png) yalnızca renkli simge, yazı ve üst çizgi göründü.
- Maçlar ile Sıralama arasında kaydırma yarıda tutulduğunda sayfalar parmağı takip etti. Seçim rengi iki sabit sekme arasında geçiş yaptı. Maçlar'a dönünce Rotterdam araması korundu.
- [360 × 800](screenshots/initials-360.png) ve [320 × 568](screenshots/initials-320.png) boyutlarında F.Auger-Aliassime iki satıra yayıldı. İki oyuncunun kazanma yüzdeleri aynı hizada kaldı.
- 36 birim testi, TypeScript ve ESLint kontrolleri geçti. Kısaltmalar aynı olduğunda tam isim kullanımı ve uzak sekme geçişinde ara sekmelerin vurgulanmaması test edildi.
- İki Android paketinin imzası ve hizalaması doğrulandı. Örnek fikstür yalnızca demo paketinde bulunuyor. Emülatör açılırken Android sistem arayüzü yanıt süresi uyarısı verdi. Bu turda fiziksel cihaz ve iOS denemesi veya kare hızı ölçümü yapılmadı.

## 1.4.0 · Etkileşimli sekmeler ve sabit oyuncu sütunları

20 Aralık 2026'da Android 14 emülatöründe kontrol edildi. Emülatör açılırken Android sistem arayüzü ve Quickstep yanıt süresi uyarısı verdi. Bu ortamda fiziksel telefondaki kare hızı ölçülmedi. iOS ve fiziksel cihaz denemesi yapılmadı.

- Sayfalar ve alt gösterge aynı konum değerini kullanıyor. Komşu ekranlar önceden hazırlanıyor. Hızlı kaydırma, kısa hareketten geri dönme, yön değiştirme, ilk ve son sekmede durma ve uzak sekmeye dokunma davranışları için birim testleri var.
- Oyuncunun soyadı ve kazanma olasılığı aynı sütunda gösteriliyor. Uzun soyadları satıra sarılıyor. İki oyuncu aynı soyadı taşıyorsa tam adları kullanılıyor.
- 360 × 800 boyutunda [beş maç](screenshots/glide-matches.png) aynı anda görüldü. [Kaydırmanın ortasında](screenshots/glide-halfway.png) ekranda Maçlar ile Sıralama yan yana göründü ve alt gösterge iki simgenin arasına geldi. Parmağı başlangıca yaklaştırıp bırakmak Maçlar ekranına geri döndürdü. Sekmeler arası kaydırma, uzak bir sekmeye dokunma ve açık sekmeye tekrar dokunarak başa dönme denendi.
- [Rotterdam araması](screenshots/glide-names.png) sekme değiştirip geri dönünce korundu. [320 × 568 boyutunda](screenshots/glide-small.png) Auger-Aliassime iki satırda ve iki yüzde aynı hizada göründü.
- 34 birim testi ile TypeScript ve ESLint kontrolleri geçti. İki Android test paketinde imza ve dosya hizalaması kontrol edildi. Normal paketin kaynak eşlemesinde demo fikstürü bulunmuyor.

## 1.4.0 · Portreler, tur rozetleri ve sekme geçişleri

19 Aralık 2026'da Android 14 emülatöründe 360 × 800 ve 390 × 844 boyutlarında kontrol edildi. Emülatörde Android sistem arayüzü yanıt süresi uyarısı verdi. Sistem toparlandıktan sonra testler sürdürüldü.

- Yaklaşan maç kartları için 209 yerel fotoğrafın her birine kadraj tanımlandı. [Rotterdam](screenshots/tour-rotterdam.png) aramasında Khachanov ve Nakashima, [Stuttgart](screenshots/tour-stuttgart.png) aramasında Griekspoor kontrol edildi. İsimler aynı yazı boyutunda kaldı. İki uzun isim gerektiğinde yüzdeleriyle ayrı satırlara geçti.
- Web projesinin Git geçmişindeki 65 farklı fikstür sürümünden 63'ünde görünür maç vardı. Güncelleme anında mevcut görünürlük kuralları ve İstanbul saati esas alındığında 26 sürüm bir gün, 34 sürüm iki gün, 3 sürüm üç gün içeriyordu. Tek tarih kaldığında kaydırma alanı sade bir tarih satırına dönüyor.
- [Maçlar](screenshots/tour-dark.png), [Sonuçlar](screenshots/tour-results.png) ve [Düellolar](screenshots/tour-showroom.png) ekranlarında tur rozetleri kontrol edildi. [Final, çeyrek final ve yarı final](screenshots/tour-rounds.png) birlikte filtrelendi. [Kompakt ekranda](screenshots/tour-360.png) beş maç görünür kaldı.
- Beş sekme arasında iki yönde geçiş, maç takvimini kaydırma, sıralama yıllarını kaydırma ve birden fazla tur seçimi denendi. Takvim filtreyle kısaldığında yatay konumun yeniden hesaplanması için bir test eklendi.
- 31 birim testi ile TypeScript ve ESLint kontrolleri geçti. Android test paketleri mevcut yerel Android derlemesi ve güncel Hermes paketiyle hazırlandı. Fiziksel telefon ve iOS denemesi yapılmadı.

## 1.4.0 · Maç takvimi ve kompakt liste

19 Aralık 2026'da Android 14 emülatöründe varsayılan yazı boyutuyla denendi. İlk açılışta Android sistem arayüzü ve Quickstep yanıt süresi uyarısı verdi. Sistem toparlandıktan sonra testler tamamlandı.

- Demoda 28 maç var. İstanbul saatine göre ilk tarih seçilince 20 maç listeleniyor. Yatay kaydırmayla son tarihe ve saati beklenen maça ulaşıldı. Tümü seçeneği 28 maçı geri getirdi.
- [390 × 844](screenshots/calendar-day.png) ve [360 × 800](screenshots/calendar-360.png) boyutlarında başlık ve takvimle birlikte beş tam maç görüldü. İlk denemede 360 × 800 boyutunda beşinci satır kesiliyordu. Kart içi boşluklar ve kenarlardaki portrelerin kırpılması düzeltildi.
- [320 × 568](screenshots/calendar-small.png) boyutunda takvimle iki tam maç ve üçüncü maçın bir bölümü, [kaydırıldığında](screenshots/calendar-small-scroll.png) dört tam maç göründü. Maçlar sekmesine tekrar dokununca takvime dönüldü.
- [Türkçe ve koyu görünümde](screenshots/calendar-tr-dark.png) ilk kart açıldı. [Analizde](screenshots/calendar-analysis.png) iki oyuncunun adı, büyük fotoğrafları ve kazanma olasılıkları doğrulandı.
- TypeScript, ESLint ve 25 birim testi geçti. Yerel test APK'larında mevcut Android derlemesinin Hermes paketi yenilendi. İki APK da yeniden test anahtarıyla imzalandı ve hizalamaları kontrol edildi. Normal pakette demo verisi bulunmadığı kaynak eşlemelerinden doğrulandı. Bu değişiklikler iOS'ta veya fiziksel telefonda denenmedi.

## 1.4.0 · İsteğe bağlı test fikstürü

19 Aralık 2026'da Android 14 emülatörüne (390 × 844) normal uygulamanın yanına UMTennis Demo kuruldu. Emülatör açılırken Android sistemi, Quickstep ve sistem arayüzü yanıt süresi uyarısı verdi. Uyarılar geçtikten sonra aşağıdaki kontroller tamamlandı.

- [12 örnek maç](screenshots/demo-upcoming.png) açılışta göründü. [Filtreler](screenshots/demo-filters.png) temizlendiğinde tüm liste geri geldi.
- [Çim ve R32](screenshots/demo-grass.png) tek maç getirdi. [0,5 yıldızlı maçın analizi](screenshots/demo-analysis.png) açıldı. [Toprak ve QF](screenshots/demo-clay.png) ile [sert kort ve RR](screenshots/demo-rr.png) ikişer maç getirdi.
- [Sonuçlar](screenshots/demo-results.png) canlı arşivden 412 kayıt, 411 geçerli tahmin ve 267 doğru tahmin gösterdi. Örnek maçlar isabet oranına dahil edilmedi.
- 24/24 birim testi, ESLint ve TypeScript kontrolleri geçti. Android test paketinin v2 imzası ve ayrı uygulama kimliği (`com.umtennis.mobile.demo`) doğrulandı. Normal APK'nın SHA-256 değeri değişmedi.

Demo APK SHA-256

    956f558f931de120900dfe6ca8fcb0df832085085f035e1b1edf2570b127d3e5

## 1.4.0 · Sekmeler ve kaydırma

19 Aralık 2026'da Android 14 emülatöründe yerel test APK'sı ile kontrol edildi. Uygulama ortadaki Maçlar sekmesinde açıldı. Açık sekmeye tekrar dokununca beş ekranın tamamında listenin başına dönüldü.

| Soldan sağa | Kaydırma sonrası | Tekrar dokununca |
| --- | --- | --- |
| Düellolar | [Sonraki eşleşmeler](screenshots/v140-showroom-down.png) | [İlk düello](screenshots/v140-showroom-top.png) |
| Sonuçlar | [Turin araması](screenshots/v140-results-down.png) | [Arama ve 14 sonuç korundu](screenshots/v140-results-top.png) |
| Maçlar | [Daralan çubuklar](screenshots/v140-home-compact.png) | [Turnuva takvimi](screenshots/v140-home.png) |
| Sıralama | [115. oyuncu](screenshots/v140-ranking-down.png) | [Podyum](screenshots/v140-ranking-top.png) |
| Model | [İstatistikler](screenshots/v140-model-down.png) | [Model özeti](screenshots/v140-model-top.png) |

- 390 × 844 boyutunda [açık](screenshots/v140-light-en.png) ve [koyu](screenshots/v140-dark.png) görünüm incelendi. Açık temada beyaza yakın kartların arkasında hafif nane tonlu bir zemin var. Seçili sekme yazısının seçim zeminiyle kontrastı açık temada 5,44:1, koyu temada 9,27:1.
- 320 × 568 boyutunda [Türkçe](screenshots/v140-small.png) ve [İngilizce](screenshots/v140-matches-en.png) sekme adları sığdı. [Çubuklar daraldığında](screenshots/v140-small-compact.png) da beş etiket okunuyor.
- TypeScript ve ESLint kontrolleri ile 21 birim testi geçti. İki yeni test kaydırma yönünü, kısa sayfaları ve listenin sınırlarında çubukların davranışını kapsıyor. Canlı kaynak testinde 412 maçtan 411'i değerlendirildi. 267 doğru tahminle isabet oranı %64,96 oldu.
- Emülatör açılırken Android sistem arayüzü yanıt süresi uyarısı verdi. Sıralama hızlı kaydırıldığında React Native bir VirtualizedList güncelleme uyarısı kaydetti. Uygulama çökmedi. Fiziksel cihazda kaydırma performansı ölçülmedi.
- Android ve iOS için Expo paketlemesi tamamlandı. iOS simülatörü veya fiziksel iPhone üzerinde çalıştırılmadı. Android 1.4.0 (7) test APK'sının v2 imzası ve iki işlemci mimarisi (arm64-v8a, x86_64) doğrulandı. 209 yerel oyuncu fotoğrafı pakette kaynak dosyalarıyla birebir eşleşti.

APK SHA-256

    d835502d71761b8868fc5087e1ff37cead93c3b85a1799f9dfec5af54d4c643f

## 1.3.1 · Görünüm ve Sonuçlar sütunları

18 Aralık 2026'da Android 14 emülatöründe 390 × 844 ve 320 × 568 boyutlarında kontrol edildi. Emülatör açılırken sistem arayüzü yanıt süresi uyarısı verdi. Sistem açıldıktan sonra uygulama ekranları incelendi.

- Açık üst çubuğun mavi gri ve mint tonları korundu. Alt çubuk aynı renkleri kullanıyor. Koyu temada iki çubukta da lacivertten koyu turkuaza geçiş var.
- Açık tema zemini #E8EEF3, kart ve maç satırları #F4F7FA oldu. Birim testindeki metin renkleri ile zeminler ve geçişlerin üç renk noktası arasındaki en düşük kontrast 4,76:1.
- Model başlığı ile olasılık değerleri aynı sol hizayı paylaşıyor. İngilizce Sets sütunu iki ekran genişliğinde de ayrı okunuyor.
- TypeScript, ESLint, 19 birim testi ve canlı veri kontrolü geçti. Android ve iOS Expo paketlemeleri tamamlandı. ARM64 ve x86_64 test APK'sının v2 imzası ve 209 portre dosyası doğrulandı. Fiziksel cihaz ve iOS simülatörü kullanılmadı.

| Boyut | Açık | Koyu |
|---|---|---|
| 390 × 844 | [Sonuçlar](screenshots/v131-light.png) | [Sonuçlar](screenshots/v131-dark.png) |
| 320 × 568 | [Sonuçlar](screenshots/v131-small-light.png) | [Sonuçlar](screenshots/v131-small-dark.png) |

[Ana ekran](screenshots/v131-home.png)

APK SHA-256 değeri 4becdd76ae45f71befeb7a2b41529343b901acbdfb7fe74a6fbfac3869b6fe11.

## 1.3.0 · Filtreler, turnuva listeleri ve görsel düzen

18 Aralık 2026'da Windows ve Android 14 emülatöründe 390 × 844 ve 320 × 568 boyutlarında kontrol edildi. Türkçe ve İngilizce kullanıldı. Emülatör ilk açılırken sistem arayüzü yanıt süresi uyarısı verdi. Sistem açıldıktan sonra uygulama yeniden başlatılarak testlere devam edildi.

| Kontrol | Sonuç |
|---|---|
| TypeScript, ESLint, testler | Hata yok. 19/19 birim testi geçti. |
| Canlı veri | Fikstür boş. 412 geçmiş maç, 411 geçerli tahmin, 267 doğru, %64,96 isabet. |
| Çoklu seçim | Almaty ve Basel ile F ve SF seçildi. Altı maç, üç doğru. F kaldırılınca dört maç, iki doğru. Tüm seçimler temizlenince 412 kayıt geri geldi. |
| Turnuvalar | Turin kapatıldığında Stockholm açık kaldı. Sadece maçların görünürlüğü değişti, isabet hesabı değişmedi. Maç satırı ayrıntı açmıyor. |
| Sıralama | 150. oyuncu görünürken seçili Sıralama sekmesine yeniden dokunuldu ve podyuma dönüldü. |
| Model | Dekoratif simge kaldırıldı. Yıllık isabet grafiği %65,8 ile %66,6 arasında 0,2 yüzde puanı aralıklı etiketler gösteriyor. |
| Fotoğraflar | Dokuz düello incelendi. Sinner ve Fritz için fotoğrafa özgü kadraj uygulandı. Kolun kart içinde aniden kesildiği ilk sürüm düzeltilerek iki portre yeniden kontrol edildi. |
| Karşılaştırma | Galibiyet ve mağlubiyet aynı yuvarlak biçimde. Çift hata çubuğu sayıyla orantılı. Düşük sayı avantajlı. Sıralamalar çubuksuz. |
| Paket | Android ve iOS Expo dışa aktarımı tamamlandı. ARM64 ve x86_64 test APK'sının v2 imzası ve 209 portre dosyası doğrulandı. |

Canlı fikstür boş olduğu için turnuva ve tur filtreleri, ortak filtre bileşeninin sonuç ekranında ve birim testlerinde kontrol edildi. Gerçek iOS cihazı ve simülatörü kullanılmadı.

[Ana ekran](screenshots/v130-home.png) · [İngilizce](screenshots/v130-home-en.png) · [Kapalı turnuva](screenshots/v130-closed.png) · [Çoklu seçim](screenshots/v130-multi.png) · [Koyu tema](screenshots/v130-filtered.png) · [Küçük ekran](screenshots/v130-filter-small.png)

[Düellolar](screenshots/v130-duels.png) · [Sinner](screenshots/v130-sinner.png) · [Fritz, ilk deneme](screenshots/v130-before-fritz.png) · [Fritz, son kadraj](screenshots/v130-fritz.png) · [Dar ekran](screenshots/v130-small.png) · [Form ve çift hata](screenshots/v130-career.png)

[150. sıra](screenshots/v130-ranks-scroll.png) · [Podyum](screenshots/v130-ranks-top.png) · [Model](screenshots/v130-model.png) · [Yıllık grafik](screenshots/v130-accuracy.png) · [Ayarlar](screenshots/v130-settings.png)

APK SHA-256 değeri a2fa3a30cf11bda4ea1434cedbdddb099aaf974cf42f647f794b908c46dc1350.

## 1.2.0 · Geçmiş maçlar ve oyuncu karşılaştırması

18 Aralık 2026'da Windows ve Android 14 emülatöründe denendi. İlk kurulum sırasında Android sistem arayüzü yanıt süresi uyarısı verdi. Paket yöneticisi güncellemeyi tamamladıktan sonra uygulama açıldı. Satır ayrıntıları ve filtrelenmiş özetler son APK'da yeniden denendi.

| Kontrol | Sonuç |
|---|---|
| TypeScript, ESLint, birim testleri | Hata yok. 17/17 test geçti. |
| Canlı veri | 412 maç, 411 geçerli tahmin, 267 doğru, 144 yanlış, 1 geçersiz. İsabet %64,96. |
| Gruplama | Turin adı iki farklı biçimde geldi. Aynı turnuva başlığında 14 maç toplandı. Toplam 412 farklı kimlik korundu. |
| Arama | Tabilo araması 9 maç, 4 doğru ve %44,44 gösterdi. Arama temizlenince tüm kayıtlar geri geldi. |
| Maç ayrıntısı | Turin finali 2–0, Alcaraz için güven %73,28. İstanbul saatiyle planlanan başlangıç 20.00 ve gerçekleşen başlangıç 20.15. |
| Özel sonuçlar | Setler eşitken yarıda kalan maçta kaynağın belirttiği kazanan kullanıldı. Diskalifiye edilen maçta set sayısı yerine çizgi gösterildi. |
| Yıldız ve sayılar | Showroom ve Upcoming aynı kartı kullanıyor. İki temada maç kalitesi altın yıldızla koyu zeminde. Avantajlı istatistikler iki punto büyük ve kalın. Eşitlikte vurgu yok. |
| Paketleme | Android ve iOS Expo export başarılı. Fiziksel iOS cihazında çalıştırılmadı. ARM64 ve x86_64 APK'nın v2 test imzası ve tüm 209 portre dosyası doğrulandı. |

Fikstür boştu. Yaklaşan maçlar için sabit Turin verisiyle birim testleri, görsel kontrol için ortak kartın Showroom sürümü kullanıldı. Geçmiş sonuçlarda arşivin sağladığı toplam set sayısı gösterilir. Tek tek setlerin oyun skorları bu kaynakta yoktur.

[Sonuçlar, açık](screenshots/v120-results-light.png) · [Koyu](screenshots/v120-results-dark.png) · [Ayrıntı](screenshots/v120-details.png) · [Arama](screenshots/v120-search-dark.png) · [Turnuva başlıkları](screenshots/v120-tour.png) · [320 × 568](screenshots/v120-320.png)

[Maç kalitesi](screenshots/v120-rating.png) · [Sıralama ve Elo](screenshots/v120-comparison.png) · [Servis karşılaştırması](screenshots/v120-career.png)

APK SHA-256 değeri 05d424ef7c88ffa1537bdcee199f575a0481e42cb7665ca69471d597da22bea8.

## 1.1.1 · Yıldızlar ve maç istatistikleri

18 Aralık 2026'da Android 14 emülatöründe 1.1.0 üzerine kuruldu. Favori oyuncu ve kayıtlı maç korundu. 390 × 844 çözünürlükte Federer–Nadal analizi açıkken sistem teması değiştirildi. İki temada da seçili yıldız parlak yeşil, maç kalitesi yıldızı altın rengiyle gösterildi. Açık zeminde yıldızlara koyu bir kenar çizgisi eklendi.

Sıralama, puan, H2H ve servis istatistiklerinde onay işareti ve açıklama satırı kaldırıldı. Avantajlı sayı yeşil, eşit ATP sıraları nötr kaldı. Ekran okuyucu için avantaj bilgisi erişilebilirlik etiketinde korundu. Ekran okuyucuyla sesli doğrulama yapılmadı.

| Görünüm | Açık | Koyu |
|---|---|---|
| Maç ve favori yıldızları | [Görsel](screenshots/v111-light-stars.png) | [Görsel](screenshots/v111-dark-stars.png) |
| Karşılaştırma | [Görsel](screenshots/v111-light-comparison.png) | [Görsel](screenshots/v111-dark-comparison.png) |

[Form ve servis istatistikleri](screenshots/v111-career.png)

TypeScript ve ESLint başarılı. 13/13 test geçti. Canlı veri kontrolünde 411 tahminin 267'si doğru (%64,96). Android ve iOS Expo paketlemesi tamamlandı. Android test APK'sının v2 imzası ve 209 portrenin dosya bütünlüğü doğrulandı. Emülatör ilk açılırken Android sistem arayüzü yanıt süresi uyarısı verdi. Sistem açıldıktan sonra kontroller tamamlandı. Fiziksel cihaz ve iOS simülatörü kullanılmadı.

APK SHA-256 değeri 38bb1c4b8da54d08e5612c7c9b7738bab9bca6bb4b95d157c91ed37b2ba1cb75.

## 1.1.0 · Görünüm, karşılaştırmalar ve portreler

18 Aralık 2026 tarihinde Windows üzerinde çalışıldı. Arşivdeki 404 aktif oyuncunun 192'si için portre pakete dahil. Genel Elo sıralamasının ilk 100 oyuncusu bu grubun içinde. 209 dosya, farklı dönemlerde çekilmiş fotoğrafları ve güncel listede bulunmayan tarihsel oyuncuları da içerir.

| Kontrol | Sonuç |
|---|---|
| TypeScript ve ESLint | Hata ve uyarı yok |
| Birim testleri | 12/12 geçti |
| Portreler | 209 WebP dosyası açıldı. Her görselde görünür piksel olduğu doğrulandı. Dokuz düellonun her iki tarafı da beklenen kaynakla eşleşti. |
| Temalar | Ana, ikincil ve durum metinlerinin dört arka plan üzerindeki kontrastı iki temada da en az 4,5:1 |
| Karşılaştırma | Küçük sıralama ve az çift hata önde. Bu ikisinde çubuk yok. Puanlar yüksek değere, yüzdeler 100'e göre ölçekleniyor. Eksik değerler ve eşitlikler tarafsız. |
| Canlı veri | Fikstür boş. Laver Cup hariç 412 sonuç, 411 geçerli tahmin, 267 doğru, %64,96 isabet. 37 Elo sezonu. |
| Expo export | Android ve iOS için Hermes paketi üretildi. İkisinde de 209 portre ve 3 kort görseli var. |
| Expo Doctor | 19/20 geçti. Sürüm denetimi @expo/ui 58.2.0, expo 58.1.4, expo-router 58.1.1 ve react-native-worklets 0.13.3 öneriyor. Mevcut kilit dosyasındaki sürümler korundu. |

İlk emülatör incelemesinde satırların orta etiketleri, avantaj işareti taraf değiştirdiğinde konum değiştiriyordu. İşaret için iki yanda yer ayrıldı. Uzun istatistik ekranında oyuncu adlarının görünür kalması için isim satırı sabitlendi. Android'de bu değişiklik isimlerin alt alta görünmesine yol açtı. Sabit alan ve içindeki iki sütun ayrı tanımlanarak hizalama düzeltildi.

### Android üzerinde kontrol

1.0.0 üzerine 1.1.0 kuruldu. Android 14 emülatöründe Türkçe, Europe/Istanbul, [favori ve kaydedilen maç](screenshots/theme-light-saved.png) korundu. Sistem modunda cihazın açık ve koyu görünümüne geçildi. Elle seçilen açık ve koyu görünümler uygulamanın yeniden açılmasında korundu. Sistem arayüzü, emülatör açılırken yanıt süresi uyarısı verdi. Sistem açıldıktan sonra testler sürdürüldü. Uygulama çökmesi görülmedi.

| Ekran | Açık | Koyu |
|---|---|---|
| Ana ekran | [Görsel](screenshots/theme-light-home.png) | [Görsel](screenshots/theme-dark-home.png) |
| Ayarlar | [Görsel](screenshots/theme-light-settings.png) | [Görsel](screenshots/theme-dark-settings.png) |
| Maç | [Görsel](screenshots/theme-light-duel.png) | [Görsel](screenshots/theme-dark-duel.png) |
| İstatistikler | [Görsel](screenshots/theme-light-comparison.png) | [Görsel](screenshots/theme-dark-comparison.png) |

[320 × 568 istatistikler](screenshots/theme-320-career.png) · [390 × 844 istatistikler](screenshots/theme-dark-career.png) · [Sinner–Alcaraz](screenshots/theme-light-sinner.png) · [Sonuçlar](screenshots/theme-light-results.png) · [Elo podyumu](screenshots/theme-light-rankings.png) · [Showroom](screenshots/theme-light-showroom.png)

### Portreler

Dokuz Showroom senaryosu kaydırılarak incelendi. 67 görselin üstündeki şeffaf alan %8'den, bunların 47'sinde %15'ten büyüktü. Bu dosyalarda fotoğrafın görünür bölümüne göre yükseklik hesaplanıyor ve görsel alt kenara hizalanıyor. Birim testi kayıtlı boşlukların gerçek dosyalarla uyumunu da denetliyor.

[Bu Yunchaokete, önce](screenshots/theme-before-bu.png) · [Bu Yunchaokete, sonra](screenshots/theme-player-bu.png) · [Dominic Stricker](screenshots/theme-player-stricker.png)

### Paket

ARM64 ve x86_64 test APK'sının v2 imzası doğrulandı. Boyut 84.587.021 bayt. Kaynaklardaki 209 WebP portrenin her biri APK içindeki dosyayla SHA-256 düzeyinde eşleşti. APK SHA-256 değeri 3b89163871e55c57f23ae7de0ad9a54d1ff6b47dbeb965b362b781e8a0f48a9c. iOS denetimi Expo paketlemesiyle sınırlıdır. Fiziksel cihaz, mağaza imzası veya yayın işlemi yapılmadı.

---

## 1.0.0 · Önceki sürümün testleri

15–16 Aralık 2026 tarihlerinde Windows üzerinde, Android 14 x86_64 emülatörü ve Expo SDK 58 ile çalışıldı. Aşağıdaki rakamlar inceleme anındaki veri setine aittir.

## Paket ve kontroller

| Kontrol | Sonuç |
|---|---|
| TypeScript ve ESLint | İkisi de hatasız tamamlandı |
| Veri testleri | 7/7 geçti |
| Expo Doctor | 20/20 geçti |
| Üretim için Expo export | Android ve iOS Hermes paketleri hazır |
| Android | 1.0.0, ARM64 ve x86_64, yerel test imzası doğrulandı |

APK için SHA-256 değeri `FB1EE62437AD3391FF2F7C1408AC634DF60FCA5E3C35FF86E7CBE1C71E73D124`. Paket 79.949.957 bayt. Kaynak akışı yeniden canlı uçlara bağlandı. Üretim paketinde Turin test zamanı ve test dosyası yolu bulunmadı.

### Bağımsız Android APK testi

16 Aralık'ta test imzalı APK ayrı bir Android 14 emülatörüne kuruldu. Uygulama Metro ve Expo Go olmadan sıfırdan açıldı. Beş sekmeye girildi. İstanbul saatine geçince Turin finali 17.15 yerine 20.15 olarak gösterildi. Roger Federer favorilere, Wimbledon senaryosu kaydedilen maçlara eklendi.

Uygulama işlemi durduruldu ve emülatör uçak modundayken uygulama yeniden açıldı. [Kayıtlı veri uyarısı](screenshots/apk-offline.png), [favori ve maç](screenshots/apk-saved.png), [sonuçlar](screenshots/apk-offline-results.png) ve [Elo arşivi](screenshots/apk-offline-rankings.png) görüntülendi. Türkçe ve İstanbul saati korundu. Ağ geri geldiğinde yeniden deneme ve aşağı çekerek yenileme kontrolleriyle canlı veriye dönüldü.

İlk Android geliştirme oturumlarında emülatör başlarken sistem arayüzü yanıt süresi uyarısı verdi. Expo Go, yazı ölçeği arka arkaya değiştirilirken bir kez yeniden başlatıldı. Büyük yazı testi temiz açılışla tekrarlandı. Bağımsız APK'nın çevrimiçi ve çevrimdışı açılışlarında uygulama çökmesi görülmedi.

[APK ana ekranı](screenshots/apk-home-tr.png) · [Düellolar](screenshots/apk-duels.png) · [Analiz](screenshots/apk-analysis.png) · [Sonuçlar](screenshots/apk-results.png) · [Sıralama](screenshots/apk-rankings.png) · [Model](screenshots/apk-model.png)

## Verinin doğrulanması

- Üç canlı HTTPS kaynağı mobil şemalardan geçti. 9 Aralık tarihli maç verisinde yaklaşan maç sayısı sıfır, Elo arşivinde 404 aktif oyuncu ve 37 sezon vardı.
- 415 sonuçtan üç Laver Cup kaydı kaldırıldı. 412 maçın birindeki diskalifiye çıkarıldığında 411 tahminin 267'si doğru, 144'ü yanlıştı. İsabet oranı %64,96 çıktı. Lyon yarı finalindeki negatif kimlikli gerçek maç hesaba dahil edildi.
- Dolu fikstür kontrolünde web geçmişindeki `aa9f81a` sürümünden gelen üç Turin maçı ve kaydın orijinal zamanı kullanıldı. [Liste](screenshots/turin-replay.png) ve [analiz](screenshots/turin-analysis.png) Medvedev için %62,6 gösterdi. [Alt güven sınırı %70](screenshots/filters.png) seçilince [iki karşılaşma](screenshots/turin-filter.png) kaldı. Test geçici olarak yalnızca geliştirme oturumunda yapıldı. Üretim akışı bu kayıtları okumaz.
- Dokuz Showroom senaryosu şema ve ayrıştırma kontrolünden geçti. Federer–Nadal senaryosu açıldı. Favori oyuncu ve kayıtlı karşılaşma [kaydedilenler](screenshots/saved-tr.png) ekranında doğrulandı.
- Türkçe ve Europe/Istanbul seçimi [ayarlar ekranında](screenshots/settings-tr.png) doğrulandı. 19 saat dilimi, altı dil, yazım hataları, program belirsizliği, tarihi geçmiş kayıtlar, eksik tahminler ve Elo sıralamasının arama sırasındaki davranışı birim testlerinde kontrol edildi.
- Elo arşivinde tüm zamanlar ve toprak kort seçildi. [Mensik araması](screenshots/search-tr.png) filtre öncesi 236. sırayı korudu. Federer profilindeki [2004 sezonu](screenshots/player.png) grafikte seçildi. Tarihsel portresi profilde de kullanıldı.
- [Büyük yazı](screenshots/large-text.png) kontrolünde Android yazı ölçeği 1,3 olarak ayarlandı. Erişilebilirlik ağacında sekmeler, ayarlar, kayıtlar, oyuncu isimleri, yüzdeler ve senaryo etiketi kontrol edildi. Tam TalkBack ve VoiceOver oturumu yapılmadı.

## Ekranlar

[Maçlar](screenshots/home-tr.png) · [Düellolar](screenshots/showroom-tr.png) · [Analiz](screenshots/analysis-tr.png) · [Form](screenshots/analysis-form.png) · [Kariyer](screenshots/analysis-career.png) · [Sonuçlar](screenshots/results-tr.png) · [Elo](screenshots/rankings-tr.png) · [Zirveler](screenshots/elo-peaks.png) · [Model](screenshots/model.png)

## Görsel denetim

| Ekran boyutu | İncelenen görüntü |
| --- | --- |
| 320 × 568 | [Küçük telefon](screenshots/home-320.png) |
| 360 × 800 | [Kompakt telefon](screenshots/home-360.png) |
| 390 × 844 | [Standart telefon](screenshots/home-v2.png) |
| 430 × 932 | [Büyük telefon](screenshots/home-430.png) |
| 768 × 1024 | [Tablet](screenshots/home-768.png) |

İlk tasarımda turnuva adı topun üzerine taşıyor, dar ekranda bir sözcük ikiye bölünüyordu. [İlk görünüm](screenshots/before-home.png) ile [ikinci görünüm](screenshots/home-v2.png) karşılaştırılarak yazı boyutları ve kadraj düzeltildi. Takvim sıkılaştırıldı ve oyuncuların yüzlerine daha çok alan açıldı. Üçüncü turda dar ekran başlıkları iki satırla sınırlandı, otomatik yenilemede gereksiz yükleme göstergesi kaldırıldı, Türkçe harfler ve arşiv portreleri düzeltildi.

## Kapsam

Ekran boyutları aynı Android sanal cihazında, değişen ekran çözünürlüklerinde denendi. iOS için paket doğrulaması yapıldı. Gerçek iOS donanımında ve Apple simülatöründe test yapılmadı. Fiziksel dokunsal geri bildirim ve gerçek cihaz performansı ayrıca ölçülmelidir. Mağazaya gönderim yapılmadı.

