# Değişiklik günlüğü

## v4.12.2
- Mağaza sürümü: reklam test modu kapatıldı (gerçek reklamlar). Premium satın alma ve geri yükleme sandbox'ta doğrulandı.

## v4.12.1
- Enerji penceresinde Premium butonlarının altına fiyat satırı eklendi: mağazadan gelen yerel para birimi ve tutar (örn. ₺199,99). Mağaza fiyatı henüz yüklenmediyse Türkiye'de ₺199,99 gösterilir.

## v4.12.0
- Enerji sınırı 60'tan 120'ye çıktı. Ödüllü reklam +30 enerji, günde 3 hak.
- Premium: sınırsız enerji (enerji harcanmaz, göstergede ∞). Premium kullanıcıya reklamla enerji butonu gösterilmez.
- Günlük reklam hakkı bitip enerji de bitince "Premium al ve sınırsız enerji ile..." daveti ve altında taçlı, hafif animasyonlu altın "Premium al" butonu çıkar; doğrudan mağaza satın alma penceresini açar.
- Premium ekranındaki karşılaştırma tablosu ve metinler yeni kurallara göre güncellendi (11 dil).

## v4.11.2
- Web sürümündeki Premium ekranında Türkiye fiyatı (₺199,99) gösterilir. Uygulamada fiyat mağazadan okunur.

## v4.11.1
- Strateji görünümü kapatıldı, eski görünüme dönüldü (dosyalar duruyor, manifest'ten çıkarıldı).

## v4.11.0
- Yeni görünüm (strateji): koyu lacivert üst/alt çubuklar, pirinç-altın vurgular, köşeli kabartmalı butonlar, dar büyük harfli başlıklar (Oswald), logo yazısı Cinzel. Ana menü, yeni oyun ve ülke seçimi koyu harita masası üzerinde.
- Eski görünüm silinmedi: src/manifest.json içinden fonts-strateji.css ve skin-strateji.css satırları çıkarılınca geri gelir. Git'te 'tasarim-v1-yedek' etiketi de var.

## v4.10.8
- Ayarlar'ın en altındaki Kapat butonu kaldırıldı; kapatma sağ üstteki çarpıyla.

## v4.10.7
- Kapat çarpısı ortak bileşen oldu (iOS'ta kaymaması için tam ortalı SVG).
- Ayarlar penceresine sağ üstte sabit kapat çarpısı eklendi; aşağı kaydırınca da başlıkla birlikte görünür kalır.

## v4.10.6
- Premium ekranında satın alma sonucu (başarısız ya da değil) artık ekranın içinde görünür. Önceden uyarı pencerenin arkasında kalıyordu.

## v4.10.5
- Premium ekranındaki kapat çarpısı daireye ortalandı (SVG).
- Reklam başlatma: izin formu hata verse de reklam kurulumu devam eder; reklam yoksa kurulum yeniden denenir.
- Test modunda (ADS.test) reklam ve satın alma hataları mesajın yanında ayrıntılı gösterilir.

## v4.10.4
- Oyuncuya gösterilen sürüm artık mağaza sürümü (1.0.0). İç sürüm numarası yalnızca kayıt ve istatistiklerde kullanılıyor.

## v4.10.3
- Premium kartı ayarlardan kaldırıldı; yalnızca enerji penceresinde, ömür boyu olduğunu anlatan kısa açıklamayla gösteriliyor.

## v4.10.2
- Enerji penceresine altın renkli "Premium al" butonu eklendi; web dahil her yerde görünür ve Premium ekranını açar.
- Ayarlardaki Premium kartı web sürümünde de görünür (geri yükleme yalnızca uygulamada).

## v4.10.1
- Premium ekranı: ücretsiz ve Premium karşılaştırması, satın alma, geri yükleme, gizlilik ve kullanım koşulları bağlantıları. Ayarlar ve enerji penceresindeki Premium düğmeleri bu ekranı açar.
- Premium açıklamaları düzeltildi: kalkan reklamlar geçiş reklamları, isteğe bağlı ödüllü reklamlar duruyor.

## v4.10.0

- 3. fethin ardından, ay raporu kapanınca bir kez Apple ve Google'ın kendi puanlama penceresi açılır. Aynı anda geçiş reklamı gösterilmez. Puan karşılığı ödül yoktur (mağaza kuralları).
- Enerji ilk kez bitince reklam penceresi yerine ödülsüz +30 enerjilik hoş geldin hediyesi verilir. Sonraki seferlerde her zamanki pencere gelir.
- Hatırlatma bildirimi (yerel, sunucusuz): oyuncu 3 ve 7 gün girmezse kısa bir bildirim. İzin ilk ay raporundan sonra istenir; Ayarlar > Hatırlatmalar ile kapatılır. 11 dil.
- Ödüllü reklam sınırı günde 3'ten 2'ye indi (Premium dahil).
- Android: kesin alarm izni kaldırıldı, bildirim çubuğu için tek renk taç simgesi eklendi.

## v4.9.2

- Anonim oyun istatistikleri ve oyun içi geri bildirim Supabase'e bağlandı; yönetim paneli (`public/admin.html`) aynı projeyi okur. İstatistikler Ayarlar'dan kapatılabilir.

## v4.9.1

- Öğretici oyunun son haline göre yenilendi (11 dil). Yeni adımlar: enerji, harita, bölge sayfasının Halk ve ekonomi ile Ordu sekmeleri, sefer amacı (Fetih, Sömürge, Uydu) ve zaferden sonrası (garnizon, sadakat, ayaklanma, özerklik, entegrasyon). Destek, ayarlar, diplomasi, yönetim, ülke özellikleri, savunma sanayii, üsler, sefer emirleri, hedefler, deniz hedefleri ve kapanış metinleri güncellendi. Artık var olmayan konuşlanma kartı adımı kaldırıldı.
- Ekranda bulunmayan bir öğeyi gösteren adım atlanır; adım sayacı yalnızca o modda gösterilen adımları sayar.

## v4.9.0

- Müzik değişti: eski tema kaldırıldı, 7 yeni sakin parça eklendi (Nostalgic, Soft, Safe, Strategy, Rule, Conquer, Trail to War). Hepsi aynı düşük ses seviyesine getirildi, ani yükselmeler yumuşatıldı.
- Ayarlar > Müzik'te şarkı seçimi: tek şarkı döngüde çalar ya da Mix seçilir. Mix'te işaretlenen şarkılar rastgele sırayla çalar, aynı şarkı arka arkaya gelmez. Şarkı adları 11 dile çevrildi.

## v4.8.1

- Uydu devlet teklifinin cevabı artık hemen gelmiyor: teklif gönderilir, kabul ya da ret ay sonu raporunda görünür. Bekleyen teklif varken aynı ülkeye yeni teklif yapılamaz; diplomasi kartı "Teklif gönderildi" yazar.

## v4.8.0

**Sömürge artık senin toprağın**
- Sefer amacı Sömürge seçilip savaş kazanılırsa bölge senin toprağın olur, haritada senin bayrağınla görünür. Orada asker konuşlandırabilir, üs kurabilir, yatırım yapabilirsin. Gelirinin %85'i sana akar (fethedilmiş toprakta %55).
- Sömürge halkı başta çok düşmandır (sadakat %30) ve sadakat her ay biraz daha düşer. "Sömürgelikten çıkar" sadakati hemen yaklaşık 20 puan yükseltir, ek gelir biter, bölge normal fethedilmiş toprak olur.
- Sömürgeye de fethedilmiş topraklar gibi özerklik verilebilir, entegre edilebilir ya da uydu devlet yapılabilir.
- Eski kayıtlardaki ülke sömürgeleri ilk açılışta bu yeni sömürge toprağına çevrilir.

**Sadakat ve ayaklanma**
- Fethedilmiş, sömürge ve özerk bölgelerin hepsinde halk sadakati var. Sadakat zamanla hedefe gider: sömürgede %25, fethedilmiş toprakta %38, askerî yönetim ya da entegrasyonda %45, özerk bölgede %70, artı yatırımların katkısı.
- Sadakat düşük ya da devlet kontrolü zayıfsa halk ayaklanıp toprağını geri alabilir. Bölge sayfası aylık ayaklanma ihtimalini gösterir.
- Bölge yatırımları (Halk ve ekonomi sekmesi): sağlık (sadakat +12), yol ağı (sadakat +6, kontrol +8), ekonomik yatırım (sadakat +10, bölge gelişir), karakol (kontrol +12, ayaklanma ihtimali yarıya iner) ve 3 ayda bir halka yardım (sadakat hemen +8).
- Bölge sayfasının üstünde statü etiketi: Fethedilmiş toprak, Sömürge, Özerk bölge, Entegre ediliyor, Uydu devletin.

**Savaşsız uydu teklifi**
- Ordu sayfasında Uydu amacı seçilince saldırı yerine teklif paneli açılır: güç oranı ve kabul ihtimali görünür. Ondan en az 1,2 kat güçlü olmak gerekir; fark büyüdükçe ve ilişki iyileştikçe ihtimal artar, başka bir ittifaktaysa düşer.
- Kabul ederse ülke uydun olur, haraç öder ve ittifakına girer. Reddederse ilişki 25 puan bozulur ve sana savaş açabilir. Aynı ülkeye 6 ayda bir teklif yapılır. Diplomasi kartındaki "Uydum ol" düğmesi de aynı teklifi yapar.

**Geçiş izni**
- Uydu devletin topraklarından her zaman geçebilirsin; orada asker konuşlandıramaz, üs kuramazsın.
- Müttefikin topraklarından geçmek için ilişkinin iyi olması gerekir. Hedef müttefikin de müttefikiyse geçişe izin vermez. Emir kartı nedenini yazar.

**Diğer**
- Ordu sayfasındaki Fetih, Uydu, Sömürge seçeneklerinin yanındaki simgeler kaldırıldı.
- Bütün değişiklikler Fetih ve Detaylı modda geçerli.

## v4.7.0

**Savaş: kara, deniz ve hava kuvvetleri**
- Tank, savaş gemisi ve savaş uçağı artık adetle tutuluyor. Tanklar kara üssünde, gemiler deniz üssünde, uçaklar hava üssünde durur; kapasiteyi üs seviyesi belirler (kara üssü 150 ile 1.300 tank, deniz üssü 30 ile 220 gemi, hava üssü 80 ile 480 uçak). Her üste ayda kapasitenin üçte biri kadar alım yapılabilir.
- Tek bir aracın etkisi küçüldü, toplam etki hiçbir türde 2 katı geçmez. Tank: 200 askere 1 tank kara saldırısını 2 katına çıkarır (savunmaya +%40'a kadar), daha azı orantılı katkı verir. Eski "Tank filosu" donanımı kaldırıldı; eski kayıtlarda tank seviyesi kara üssündeki tanklara çevrilir.
- Mürettebat: her gemiye 1.000, her uçağa 100 asker atanır (Ordu > Üsler). Bu askerler kara seferine katılmaz; deniz yolundan saldıranlar deniz kuvvetleri, hava yolundan saldıranlar hava kuvvetleridir. Mürettebatı eksik araç savaşa girmez. Her gemi deniz saldırısına 4.000, her uçak hava saldırısına 2.400 asker kadar ateş gücü katar.
- Deniz yolu sadece aynı denizdeki kıyılara açılır (Hazar Denizi kapalı: Türkiye Azerbaycan'a denizden saldıramaz, deniz ticareti de yapamaz) ve deniz üssünün menzili 4.000 ile 8.000 km arası. Hava üssünün menzili 3.000 ile 5.500 km arası.
- Emir kartı ulaşılamayan yolun sebebini yazar (üs yok, başka deniz, menzil dışı, mürettebat yok).

**Garnizon ve aşamalı ilerleme**
- Fethedilen bölgede kaç asker kalacağı ay raporundan sonra kaydırma çubuğuyla seçilir; kalanlar saldırının çıktığı yere döner. Pencere komşunun saldırı riskini canlı gösterir.
- Sadece fethedilmiş topraklara komşu olan bir hedefe ancak o topraklarda konuşlu askerle kara yolundan saldırılır. Örnek: Gürcistan'a asker yığılır, Rusya'ya oradan saldırılır. Asker önce o bölgeden, gerekirse anayurt yedeğinden çıkar; emir iptal edilirse geri döner.
- Sefer amacı: Fetih, Uydu (ülke kendi hükümetiyle kalır, haraç öder ve ittifakına girer) ve Sömürge. Şartı tutmayan seçenek gerekçesiyle kapalı görünür.

**Fetih modunda savaş artık Detaylı moddaki gibi**
- Konuşlanma, garnizon ihtiyacı, işgal yönetimi (özerklik, entegrasyon, uydu yapma), fethedilen topraktan vergi oranı, mühimmat ve diplomasiden uydu yapma Fetih modunda da açık.
- 200 oyunluk karşılaştırmada yapay zekânın oyuncuyu yok etme ve toprak alma oranları eski sürümle aynı kaldı.

**Kara sınırı ve sefer analizi**
- Kara yolu artık gerçek kara sınırına bakar (haritadaki ortak sınır çizgisinden hesaplanır). Adalara (Jersey, Kıbrıs, Japonya gibi) ve boğazın karşısına karadan saldırılamaz, sadece deniz ve hava yolu açılır.
- Müttefik topraklarından geçiş: bir müttefikin hem sana hem hedefe kara sınırı varsa onun topraklarından geçerek karadan saldırabilirsin.
- Yapay zekâ boğaz ve kısa deniz geçişlerinden saldırmaya devam eder ama şansı %10 düşer; raporda deniz saldırısı olarak görünür.
- Emir kartında şans %50'nin altındaysa "Şansın neden düşük?" kutusu en etkili beş nedeni ve ne yapılacağını yazar: ordu, deniz ve hava kuvvetleri yetersizliği, mesafe, düşman donanması ve hava gücü, tank oranı, teknoloji, moral, mühimmat, savunma donanımı, tek toprak savunması, başkent, tahkimat, arazi, kara üssü, seferberlik, ittifak desteği.

**Harita**
- Fetih modunda ülkelerin asker sayısı haritada küçük ve silik yazılır; yazılar üst üste binmez, yakınlaştırdıkça daha küçük ülkeler de görünür. Oyuncunun fethettiği bölgelerde oradaki konuşlu asker yazar. Detaylı modda gösterilmez.

**Bölge sayfası: Halk ve Ordu**
- Kendi bölgene dokununca sayfa ikiye ayrılır. "Halk ve ekonomi": nüfus, kontrol, bölge statüsü, vergi hasadı, yatırımlar. "Ordu": konuşlu asker, garnizon, saldırı riski, asker kaydırma, buradan asker toplama ve terhis, bu bölgedeki kara, deniz ve hava üsleri ile tank, gemi ve uçak alımı.
- Fethedilmiş bölgede toplanan asker orada konuşlanır; işgal altındaki halktan asker almak kontrolü biraz düşürür. Toplanabilecek sayı bölgenin çalışan nüfusuna ve kontrolüne bağlıdır.
- Asker kaydırma: kara sınırı olan komşu bölgeden ya da anayurttan. Anayurt yedeği bir bölgeye ancak kendi topraklarından kesintisiz kara yoluyla ya da aynı denizdeki bir deniz üssüyle ulaşır.
- İşgal altındaki bölgeye de kara, deniz ve hava üssü kurulabilir (ekonomik yapılar için hâlâ işgalin bitmesi gerekir).

**Diğer**
- Yeni oyunda varsayılan oyun tarzı artık Fetih.
- Tank için yeni simge; Askeriye kartında yeşil asker miğferi geri geldi.
- Faroe Adaları ve Grönland bayrakları düzeltildi (önceden Danimarka bayrağı görünüyordu).

## v4.6.0

Mağaza sürümü için hazırlık.

- iOS ve Android projeleri (Capacitor 8): `ios/`, `android/`. `npm run app` oyunu derleyip iki projeye kopyalar, `npm run ios` / `npm run android` Xcode ya da Android Studio'yu açar.
- Kayıtlar artık uygulamanın kendi dosyalarında (tarayıcıda IndexedDB). Geçici dosyaya yazıp doğrulama, CRC32 sağlama, bir önceki kayıt ve yıllık yedekler (son 3), ani kapanmada acil kopya, bozuk kayıtta otomatik yedekten açma.
- iPhone'da iCloud eşitleme (`ios/App/App/CloudSaves.swift`), Android'de otomatik uygulama yedeği.
- Kayıtlı oyunlar > ⋯: dışa aktar (.tmsave), yedekler, sil. "Kayıt dosyası yükle" ile içe aktarma.
- AdMob geçiş reklamı (ay raporundan sonra, en fazla 6 oyun ayında bir) ve tek seferlik "Reklamları kaldır" satın alımı, geri yükleme düğmesi. Şimdilik test kimlikleri.
- Gizlilik politikası sayfası (`public/privacy.html`), Ayarlar'da bağlantısı.
- Eski sürüm kayıtları ilk açılışta yeni sisteme taşınır.
- Enerji (uygulamada ve web sürümünde): her oyun ayı 10 harcar. Normal oyuncuda en fazla 60, saatte +10 (6 saatte dolu), reklam başına +20. Premium (ömür boyu, `premium_lifetime`): reklamsız, en fazla 150, yarım saatte +10, reklam başına +30. Her iki durumda günde en fazla 3 ödüllü reklam. Bitince "Reklam izle, enerji kazan" penceresi çıkar; puanlama ödülsüz ve yalnızca oyuncu isterse.
- Ana menüde "Hata bildir / öneri" formu. Mesajlar ve anonim oyun istatistikleri Supabase'e gider (`supabase/schema.sql`), çevrimdışıyken kuyrukta bekler. Ayarlar'dan istatistik kapatılabilir.
- Yönetim paneli: `public/admin.html` (ülke ve zorluğa göre oyuncu, seçilen ülkeler, oyun sonları, geri bildirim listesi).
- Alt menü küçüldü; menü sayfaları tutamaktan yukarı çekilip tam ekran açılabiliyor, yazılar biraz küçüldü.
- Haritada dar ülkelerde (Filistin gibi) bayrak artık tekrar etmiyor, tek parça görünüyor.
- Çok yönlü sefer: aynı bölgeye kara, deniz ve hava yolundan ayrı ayrı emir verilebilir. Her yol ayrı bir şans sayılır; birlikte başarı ihtimali 1 − (her yolun başarısız olma ihtimallerinin çarpımı). Örnek: %50 ve %50 → %75. Emir kartı her yolun ve birlikte ihtimalin dökümünü gösterir. Sınır artık ayda 3 hedef.
- Hava yolu: savaş uçağı olan bir hava üssünün menzilindeki (yaklaşık 5.500 km) bölgelere hava indirmesi. Taşınabilecek asker uçak sayısıyla sınırlı, kayıplar daha yüksek.
- Sefere giden askerler o ay ülkeyi savunmaz. Emir kartında ülkede kalacak asker ve en tehlikeli komşunun saldırı ihtimali (şimdi → sefer ayında) gösterilir. Ordunun yarısından fazlası seferdeyken düşman komşular fırsat saldırısı yapabilir.
- Fetih simgesi yay ve ok, enerji çipinde sarı şimşek.
- Oyun tarzı: "Yüzeysel" artık "Fetih" (oyun kuralları aynı), açıklamalar yenilendi. "Ekstra Detaylı" seçeneği "Yakında" etiketiyle eklendi, henüz seçilemiyor.

## v4.5.0

**Denge: hedeflenen kazanma oranları**
Oyuncunun kaybetme ihtimali, istenen yıllık hayatta kalma ve ülke sınıfı tablolarına göre yeniden ayarlandı. Ayarlar uzman botla oynanan kalibrasyon oyunlarıyla bulundu ve 12 mod × 100 oyunla ölçüldü. Ayrıntılar: [docs/DENGE-ANALIZI.md](docs/DENGE-ANALIZI.md).

**Yeni siyaset kuralları** (yalnızca oyuncu ülkesi; botlar eskisi gibi)
- **Sandık sapması:** seçimde oy oranı anketteki destekten rastgele sapar (standart sapma 5 puan). %53 ile seçime giren kaybedebilir, %48 ile giren kazanabilir. Sonuç mesajı gerçek oy oranını yazar.
- **Güven oylaması:** her seçim zaferinden 24 ay sonra meclis güven oylaması yapar (ilk kez 72. ayda). Eşik Kolay'da %44, Orta ve Zor'da %45; altında hükümet düşer. 6, 3 ve 1 ay kala anket haberi gelir. Başlıkta sıradaki oylama gösterilir ("güvenoyuna X ay").
- **Halk ayaklanması:** Orta ve Zor'da destek %40'ın altına inerse her ay hükümetin devrilme ihtimali vardır (her 10 puanlık açık için %5). %44'ün altında uyarı gelir.
- **İktidar yıpranması:** iktidarda geçen her yıl seçmen kesimlerinin destek hedefinden puan düşer (Kolay 1, Orta 0, Zor 0,5 puan/yıl; en fazla 12).
- **Seçmen zorluğu ayrı ayarlanıyor:** işçi, genç ve emekli kesimlerinin destek hedefi artık mod, oyun tarzı ve zorluğa göre (Gerçekçi modda ayrıca ülkenin kolay/orta/zor sınıfına göre) ayrı bir kaydırmayla belirleniyor (`BAL`, engine/config.js). Ordu sadakati eskisi gibi.
- Botlar oyuncuya ilk saldırıyı Kolay'da 24., Orta'da 20., Zor'da 9. aydan önce planlamaz (önceden 15/10/6).

**Düzeltme**
- Dengeli modda oyun kurulumundaki destek dengelemesi, zorluk farkının %80'ini de siliyordu (Kolay ile Zor arasındaki seçmen farkı fiilen 9 değil 2 puandı). Oyuncunun kaydırması artık kurulumdan etkilenmiyor.

**Arayüz ve metinler (11 dil)**
- Halk ekranında güven oylaması, ayaklanma eşiği, yıpranma ve sandık sapması notları; eğitimdeki destek açıklaması güncellendi.
- Yeni oyun sonu nedenleri: güven oylamasını kaybetmek, halk ayaklanması.
- Eski kayıtlar sorunsuz açılır: güven oylaması bir sonraki seçimden sonra başlar, ülke sınıfı yüklemede hesaplanır.

**Simülasyon araçları**
- `tools/sim/batch.mjs`: kayıt modu (`imm`: oylamalar oyunu bitirmez, her ayın oylama desteği kaydedilir), oyun başına ek kaydırma (`u`) ve `BAL` üzerine yazma (`bal`).
- `tools/sim/analyze.mjs` ve `report.mjs`: Gerçekçi modda ülke sınıflarına göre özet, 2-3. yıl sütunu, yeni bitiş nedenleri, hedef aralıklarıyla karşılaştırma (`docs/sim/hedefler-v45.json`).
- `tools/sim/cal/`: kalibrasyon betikleri.

## v4.4.1

**Güncelleme**
- Web sürümünde yeni sürüm artık hemen gelir: sayfa önbellek atlanarak istenir, yeni servis çalışanı devreye girince sayfa bir kez kendiliğinden yenilenir; netlify.toml ana sayfa için önbelleği kapatır.

**Menü ve sekmeler**
- Alt menü 7 sekmeden 5'e indi: Devlet, Bütçe, Finans, Kalkınma, Ordu.
- Devlet sekmesi iki bölüm: **Yönetim** (eski Devlet içeriği) ve **Halk**.
- Finans sekmesi iki bölüm: **Hazine** (eski Finans içeriği) ve **Piyasa**.
- Ordu sekmesinin ilk bölümünün adı **Askeriye** (Askeriye | Üsler | Sefer).
- Eski sekme adları kodda hâlâ çalışır (`openTab('people')` Devlet > Halk'ı, `openTab('market')` Finans > Piyasa'yı açar). Eğitim adımları yeni bölümlere taşındı.

**Gazete**
- Bildirimler artık **Gazete**: başlıktaki düğme gazete ikonlu. İçinde iki gazete var: oyuncunun ülkesinin gazetesi (örneğin "Türkiye Gazetesi"; oyuncuyu ilgilendiren haberler) ve **Dünya Gazetesi** (diğer bütün haberler). Gazete görünümü: başlık, sayı ve tarih satırı, aylara göre bölümler, her sayının manşeti.

**Ay sonu onayı**
- "Ayı Bitir"e basınca onay penceresi açılır. "Bir daha sorma" ile kapatılabilir; Ayarlar > "Ayı bitirmeden önce sor" ile geri açılır.

**Görseller**
- Haritadaki ve ülke seçimindeki +/−/merkez düğmeleri kaldırıldı (iki parmakla yakınlaştırma ve fare tekerleği çalışır).
- Kart, pencere ve alt başlıklarda ikon yok (Politika faizi, Borç ve kredi notu, Gelirler, Giderler, IMF, Dünya Bankası vb.). Üs türü başlıkları (Kara, Deniz, Hava üsleri) ikonlu kalır.
- Yeni ikonlar: Finans için para (banknot), asker için yıldızlı miğfer (halk memnuniyeti, asker alma ekranı, asker maaşları), Sefer için kılıcını kaldırmış süvari, hava üsleri ve savaş uçakları için savaş uçağı, ayarlar için düzgün bir çark, gazete.
- Kaydırıcı değer balonu (politika faizi vb.) kahverengi zemin, beyaz ve ince yazı.

**Düzeltmeler**
- Eğitim, başlığı emojili kartları (Göstergeler, Gelirler, Tehditler…) bulamıyordu (v4.4 ikon dönüşümünden sonra); artık eşleşme emojiden bağımsız.
- Gece modunda yapışkan bölüm seçicinin arkasından içerik görünüyordu.

## v4.4.0

**Başlangıç ve kayıt**
- Oyuncunun ülkesi dış ilişkilere sıfırdan başlar: hiçbir ittifakta değildir, kimseyle savaşta değildir, ambargo veya ticaret anlaşması yoktur, bütün ülkelerin görüşü nötrdür (0). Dünyadaki diğer ittifaklar yerinde kalır; oyuncu ülke bir ittifakın kurucusuysa ittifak başka bir üyeyle devam eder (`freshStart`, engine/diplomacy.js).
- Otomatik kayıt görünür oldu: her ay sonunda kayıt alınır ve başlıkta kısa bir "✓ Kaydedildi" işareti çıkar. Uygulama arka plana alınınca ya da kapanırken de kaydedilir. Kayıt başarısız olursa (depolama dolu/kapalı) bir kez uyarı verilir.
- Ana menüde en üstte **Devam et**: en son oynanan kayıt bayrağı, tarihi ve zorluğuyla tek dokunuşla açılır.

**Piyasa**
- Piyasa sıfırdan başlamaz: altın, gümüş, elmas, bakır (ve arka planda gıda/petrol) her yeni oyunda oyunun kendi fiyat süreciyle üretilmiş rastgele 12 aylık geçmişle açılır. Geçmiş bugünkü fiyata oturur; başlangıç fiyatları ve oyun dengesi değişmez.
- Fiyat grafiği yenilendi: ay adları, fiyat ekseni, en yüksek/en düşük ve 12 aylık değişim; "Son 12 ay / Tümü" seçimi. Maden görselleri aynı kaldı.

**Arayüz**
- Yeni görsel dil: açık kâğıt zemin, koyu mürekkep, altın vurgu, ince çizgiler; kart ve paneller sadeleşti. Yazı tipleri değişmedi.
- Renk seçenekleri (mavi/kırmızı/yeşil/kahverengi) kaldırıldı; yerine Ayarlar'da tek bir **Gece modu** anahtarı var. Gece modu koyu tonlara geçer.
- Arayüzdeki emojiler tek tip ince çizgi ikonlara çevrilir (`src/ui/icons.js`; metinler 11 dilde aynı kalır). Alt menü, başlık ve yakınlaştırma düğmeleri çizgi ikonlu.
- Bayraklar artık vektör (`src/data/flags.js`): her cihazda görünür. Önceden emoji bayrak desteği yanlış algılandığında ülke seçerken bayraklar görünmüyordu.
- Ülke seçimi: üstte her ülkenin kendi bayrağıyla boyandığı harita, altında arama ve bayraklı ülke listesi (nüfus, aylık gelir, Gerçekçi modda zorluk).
- Oyun haritasında oyuncunun toprakları kendi bayrağıyla boyanır; diğer ülkeler açık temada pastel, gece modunda koyu tonlarda.
- Başlık: bayrak, ülke adı, tarih; altında çizgilerle ayrılmış gösterge şeridi (Hazine, Destek, Ordu, Nüfus).
- Açılış ekranındaki "The Management / Ülkeni yönet. Dünyaya yön ver." korunur; renkleri temaya uyar.

**Denge simülasyonu**
- `tools/sim/batch.mjs`: 12 mod (Yüzeysel/Detaylı × Gerçekçi/Dengeli × Kolay/Orta/Zor) × 100 oyun = 1200 oyun; `analyze.mjs` özetler, `report.mjs` tabloları üretir. `tools/sim/policies.js` içinde **uzman bot** (bütçe, seçim döngüsü, ordu sadakati, tehdit ölçümü, ittifak/hediye/ticaret, yatırım, yalnızca çok güvenli fetih).
- `loadEngineFast` (tools/sim/engine.mjs): motoru tek fonksiyon kapsamında ve bölge sahipliği önbelleğiyle çalıştırır; sonuçlar önbelleksiz motorla birebir aynıdır, yaklaşık 1,5 kat hızlıdır.
- Sonuçlar ve öneriler: `docs/DENGE-ANALIZI.md` (özet ve ham veri `docs/sim/`). Bu sürümde denge değerlerine dokunulmadı.
- Ticaret gemisi rota hesabında mesafe karşılaştırması kareli mesafeyle yapılır (sonuç aynı, daha hızlı).

## v4.3.0

**İsim, logo, müzik**
- Resmî ad: **The Management: Rule the World**. "Rule the World" yalnızca logoda; uygulama içindeki ad "The Management" olarak kalır.
- Resmî logo eklendi (`src/assets/logo/the-management-logo.png`). Uygulama ikonları (1024/512/192/180) bu logodan üretildi; eski taslaklar `src/assets/logo/taslaklar/` altında.
- Ana tema müziği eklendi (`public/music/the-management-theme.mp3`, 2:26, döngüde). Müzik varsayılan olarak açık; iOS kuralı gereği ilk dokunuşta başlar. Tek dosyalık `The_Management.html` müziği gömülü taşır; `dist/index.html` ve GitHub Pages `public/music/` klasöründen okur, servis çalışanı çevrimdışı için önbelleğe alır.
- iPhone'da müziğin hiç başlamaması düzeltildi: dokunmatikte `pointerdown` ses başlatma izni sayılmıyor; artık `touchend`/`pointerup`/`click`/`keydown` dinleniyor. Gömülü müzik Safari için Blob adresine çevrilerek çalınıyor.
- Oyun ilk açılışta İngilizce başlar; dil Ayarlar'dan değiştirilir ve hatırlanır.

**Diller**
- 9 yeni dil: Almanca, İspanyolca, Fransızca, İtalyanca, Portekizce (Brezilya), Rusça, Çince (basitleştirilmiş), Hintçe, Arapça. Toplam 11 dil.
- Arapça sağdan sola (RTL) düzenle açılır; para birimi sayıları RTL içinde doğru yönde yalıtılır.
- Sayı, ondalık ayırıcı, tarih ve yüzde biçimi dile göre (Intl); büyük sayı kısaltmaları her dilde yerel (Mrd., MM, млрд, 十亿, مليار…).
- Ülke adları her dilde Unicode CLDR verisinden üretilir (`tools/i18n/names.mjs`); Filistin her dilde "Filistin" karşılığıyla gösterilir.
- Gerçek ittifak adları (Atlantik Savunma Paktı vb.) çevrildi.
- İlk açılış İngilizce. Eksik bir çeviri Türkçeye değil İngilizceye düşer.
- Ayarlar > Dil: 11 dil için 3 sütunlu ızgara.
- Çeviri iş akışı: `tools/i18n/<dil>/*.txt` (anahtar|metin) > `npm run i18n` doğrular (yer tutucu, HTML etiketi, dizi uzunluğu) ve `src/i18n/lang/<dil>.js` dosyalarını üretir. Ayrıntı: docs/I18N.md.

**Düzeltmeler**
- v4.1 öncesi kayıtlar yüklenemiyordu (kaldırılan güneş/baraj/nükleer projeleri tesis taşıma adımından önce dönüştürülmüyordu). Sıra düzeltildi; bilinmeyen proje anahtarları artık hata vermez.

**Oyun tarzı**
- "Basit / Karışık" seçenekleri "Yüzeysel / Detaylı" olarak yeniden adlandırıldı (🎈 / 🧠 aynı kaldı). İngilizce: Casual / Detailed.

## v4.2.0

**Proje yapısı**
- Tek HTML dosyası `src/` altında modüllere ayrıldı (data, i18n, engine, ui, styles); `tools/build.mjs` tek dosyalık sürümü üretir.
- GitHub Pages iş akışı, PWA (ana ekrana ekleme, çevrimdışı açılış), geliştirme sunucusu, Node simülasyon aracı.

**Lojistik ve ihracat**
- İhracat dört kanala ayrıldı: yabancı taşıyıcı (%55), kara (tır), deniz (gemi seferleri), hava (kargo uçakları).
- Bir ülkede birden fazla liman: sınır kıyı şeridi uzunluğuna göre (1-8). Liman seviyesi (1-5) ticaret gemisi kapasitesini belirler.
- Liman kalitesi (Gerçekçi modda belirgin): yakın kıyı ekonomilerine bağlantı ve gelişmişlik. Akdeniz, Kuzey Denizi ve Doğu Asya limanları uzak ve fakir kıyılardan daha çok kazandırır.
- Ticaret gemileri mesafeye göre 3/6/12 aylık seferlere çıkar, gelir dönüşte gelir. Rota oyuncu tarafından seçilebilir ya da otomatik. Müttefik ve ticaret anlaşmalı ülkelere daha çok gemi gönderilebilir, daha kârlıdır.
- Havalimanları (limandan pahalı): kargo uçağı kapasitesi ve turizm geliri; uçakların seviyesi var.
- Tırlar yalnızca kara komşularına ihracat yapar; sınır komşu sayısına ve yol/demiryolu projelerine göre.
- Ayda kategori başına 1 tesis işlemi (yeni tesis ya da bir tesisin seviyesi), tesis başına 1 birim işlemi (yeni birim ya da bir birimin seviyesi).
- Haritadaki çapa işaretleri kaldırıldı; tesisler bölge panelinde ve Kalkınma > Lojistik bölümünde.

**Askerî üsler**
- Kara üsleri (konuşlanma kapasitesi, bölge savunması), deniz üsleri (savaş gemileri), hava üsleri (savaş uçakları); hepsinin sayısı ve seviyesi var.
- Denizden saldırı için deniz üssü gerekir; donanma üstünlüğü çıkarma şansını belirler. Savaş uçakları "hava kuvvetleri" ekipmanının yerini aldı.
- Gerçekçi modda ülkeler en az altyapıyla başlar; botlar da zamanla liman, havalimanı, üs ve birim yatırımı yapar.

**Ordu ve zorluk**
- Aylık asker alma ve terhis sınırı: ordu büyüklüğü + çalışma çağındaki nüfusun karekökü; küçük ordular orantılı olarak daha hızlı büyür. Sınır "Asker al" düğmesinin altında yazar.
- Orta ve Zor zorluk: botlar oyuncuya karşı saldırı üstünlüğüne sahip, saldırı öncesi asker toplar, savunma paktı müttefikleri sefere katılır, bazı saldırılar istihbaratla önceden görülmez (baskın), seferberlik daha az etkili.

**Enerji santralleri ve yatırım getirileri**
- Kalkınma > Kaynaklar: güneş, rüzgâr, hidroelektrik ve nükleer santraller (seviye 1-5). Santraller ithalat faturasını düşürür, enerji bağımsızlığını artırır, fazlası ihraç edilir. Ayda 1 santral işlemi. Eski güneş/baraj/nükleer projeleri santrallere taşındı.
- Bütün parasal yatırımların geri ödeme süresi ölçüldü (`node tools/sim/roi.mjs`) ve hepsi uzun vadede kâra geçecek şekilde ayarlandı: en hızlılar ~20-35 ay (meslek okulu, sulama, hidroelektrik, rüzgâr), en yavaşlar ~90-115 ay (havalimanı, kentsel dönüşüm, savunma sanayii). Sektör yatırımı maliyeti sektörün büyüklüğüne göre ölçeklenir.
- Okul, toplu konut, mühimmat fabrikası ve üniversite para yerine memnuniyet, gelişmişlik, araştırma ve mühimmat getirir.

**Görseller, logo ve müzik**
- Altın, gümüş ve bakır her sayfada Piyasa'daki külçe görselleriyle gösterilir (madeni para emojisi kaldırıldı).
- Logo atölyesi (`tools/logo/logo.html`): oyunun haritası + açılış yazı tipiyle uygulama ikonu ve yazı logosu; hazır çıktılar `src/assets/logo/`. Uygulama ikonları "Klasik" logoya geçti.
- Başlık yazı tipi oyuna gömüldü (Gelasio, Georgia ile aynı ölçüler, SIL OFL): her cihazda aynı görünür.
- Müzik çalar: `public/music/` klasörüne konan dosyalar Ayarlar > Müzik açıkken döngüde çalar (`src/data/music.js`).
- Açılış ekranındaki ikinci slogan ve menüdeki "2026" kaldırıldı.

**Diğer**
- Politika faizi Finans sekmesine taşındı.
- Birincil düğmeler seçilen temanın rengini alır; basınca kısa bir animasyon oynar.
- İsrail bölgesi Filistin ile birleştirildi (199 bölge); eski kayıtlar otomatik taşınır.
- İttifaktan yardım talebinin cevabı ay sonunda bildirim ve ay raporuyla gelir.
- "Altın/elmas piyasası çöktü" gibi bildirimler artık seçilen dilde.
- Politika faizi: nötr değer %3; "nötr" yazısı kaldırıldı; seçilen değer kaydırıcının üstünde onunla birlikte hareket eder.
- Yeni tema: lacivert, koyu mavi, kırık beyaz ve açık gri; sarı vurgu kaldırıldı. Ayarlarda renk seçimi: Mavi, Kırmızı, Yeşil, Kahverengi (hepsi koyu tonlar).
- Menü ikonları (Bütçe, Halk, Piyasa) özel görseller; duyuru düğmesi 📣.
- Yeni oyun ekranı ferahlatıldı ve ortalandı; ülke seçimi haritası iki parmakla yakınlaştırılıp kaydırılabiliyor (ülke şeridinin kaydırmasından bağımsız).

## v4.1.0
- Açılış ekranı, Basit/Karışık mod, politika faizi, konuşlanma ve askerî üs, sömürge seferi, liman ağı bonusu ve kara+deniz saldırısı, ittifak yardımı sınırları, aylık bilanço defteri, kampanya etkilerinin azaltılması, Orta zorluğun zorlaştırılması.

## v4.0.0
- Bayraklar, 2026 verileri, proje çerçevesi, gıda ve enerji, liman ekonomisi, kredi notu ve borçlanma (IMF, Dünya Bankası), savunma sanayii ve mühimmat, fetih merdiveni, barış masası, yapay zekâ kişilikleri ve AI Direktörü, gerçekçi bloklar, seçim vaatleri, v3 kayıtlarının taşınması, mobil üst çubuk düzeltmesi.
