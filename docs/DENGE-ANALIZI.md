# Denge analizi v4.8: sömürge güncellemesinden sonra 1200 bot oyunu

v4.8 (sömürge toprağı, sadakat ve ayaklanma, bölge yatırımları, savaşsız uydu teklifi) sonrasında aynı 1200 oyun yeniden oynatıldı. Özet: `docs/sim/denge-ozet-v48.json`.

| Oyun tarzı · Mod | Kolay | Orta | Zor |
|---|---:|---:|---:|
| Yüzeysel · Gerçekçi | %70 (v4.5 %74, hedef 65-80) | %47 (%47, 40-55) | %20 (%23, 25-30) |
| Yüzeysel · Dengeli | %80 (%78, 65-80) | %60 (%48, 40-55) | %26 (%26, 25-30) |
| Detaylı · Gerçekçi | %55 (%64, 60-75) | %41 (%46, 35-45) | %24 (%21, 20-25) |
| Detaylı · Dengeli | %63 (%68, 60-75) | %45 (%39, 35-45) | %15 (%19, 20-25) |

- 12 modun ortalaması %46, v4.5 ile aynı; 8 mod hedef aralığında, 4 mod aralığın 3-5 puan dışında.
- Uzman bot 1200 oyunun 26'sında toprak büyüttü; yeni sadakat kuralları ölçüme neredeyse girmedi. Sapmalar v4.6-v4.7 savaş değişikliklerinden geliyor (botların oyuncuya savaş açması azaldı).
- Ayrı ölçüm (20 bölge, 48 ay): yatırımsız sömürgenin %50'si elde kaldı, yatırımlı sömürgenin %80'i, sömürgelikten çıkarılanın %95'i, fethedilmiş toprağın %90'ı.

---

# Denge analizi v4.5: hedef tablolar ve 1200 bot oyunu

Bu belge, v4.5'te oyunun kaybetme ihtimallerini istenen tablolara göre nasıl ayarladığımızı ve sonucu 12 mod × 100 uzman bot oyunuyla ölçtüğümüzü anlatır. Önceki ölçüm (v4.4.0, hiçbir denge değişikliği yokken) en altta özetlendi.

"Kazanmak" 8 yıl (96 ay) iktidarda kalmak demek: 48. ve 96. aydaki iki seçimi, 72. aydaki güven oylamasını ve arada çıkabilecek işgal ya da ayaklanmayı atlatmak.

## Kısa cevap

8 yılı tamamlama oranı (Gerçekçi satırları kolay/orta/zor ülke 34/33/33 karışımıdır):

| Oyun tarzı · Mod | Kolay | Orta | Zor |
|---|---:|---:|---:|
| Yüzeysel · Gerçekçi | %74 (hedef 65-80) | %47 (40-55) | %23 (25-30) |
| Yüzeysel · Dengeli | %78 (65-80) | %48 (40-55) | %26 (25-30) |
| Detaylı · Gerçekçi | %64 (60-75) | %46 (35-45) | %21 (20-25) |
| Detaylı · Dengeli | %68 (60-75) | %39 (35-45) | %19 (20-25) |

- 8\. yıl sütununda 12 modun 9'u hedef aralığında. Diğer üçü aralığın 1-2 puan dışında: Yüzeysel · Gerçekçi · Zor %23, Detaylı · Dengeli · Zor %19, Detaylı · Gerçekçi · Orta %46.
- Yıllık hayatta kalma tablosunun 60 hücresinden 42'si aralıkta. Dışarıda kalanların çoğu 1-5 puan uzakta. 100 oyunluk bir ölçümde yüzde değerinin kendi belirsizliği ±5 puan civarında.
- Ülke sınıfı tablosunun 18 kazanma hücresinden 11'i aralıkta. Sınıf başına 33-34 oyun olduğu için buradaki belirsizlik ±8 puan.
- Eksenler: **Yüzeysel %49, Detaylı %43** (Yüzeysel artık daha kolay). Gerçekçi ve Dengeli ikisi de %46. Kolay %71, Orta %45, Zor %22.

## Ne değişti (v4.5)

Bütün yeni kurallar yalnızca oyuncu ülkesine uygulanır; botların ekonomisi ve davranışı aynı. Ayarlar `engine/config.js` içindeki `BAL` tablosunda.

1. **Sandık sapması.** Seçimde oy oranı = anketteki destek + rastgele sapma (normal dağılım, standart sapma 5 puan). Eskiden %50,1 ile her zaman kazanılıyordu; artık %55 ile seçime girenin kaybetme ihtimali yaklaşık %16, %60 ile %2.
2. **Güven oylaması.** Her seçim zaferinden 24 ay sonra meclis güven oylaması yapar (ilk kez 72. ayda). Eşik Kolay'da %44, Orta ve Zor'da %45; oy aynı sapmayla hesaplanır.
3. **Halk ayaklanması.** Orta ve Zor'da destek %40'ın altındaysa her ay hükümet düşebilir: her 10 puanlık açık için %5.
4. **İktidar yıpranması.** İktidardaki her yıl için işçi, genç ve emekli kesimlerinin destek hedefinden Kolay'da 1, Zor'da 0,5 puan düşer (Orta'da 0; en fazla 12 puan).
5. **Seçmen zorluğu ayrı ayarlanıyor.** İşçi, genç ve emekli kesimlerinin destek hedefine eklenen puan:

| | Kolay | Orta | Zor |
|---|---:|---:|---:|
| Yüzeysel · Dengeli | +12 | −8 | −16,5 |
| Detaylı · Dengeli | −10 | −21,5 | −27 |
| Yüzeysel · Gerçekçi (kolay / orta / zor ülke) | +3 / +3 / +12 | −6 / +1,5 / +1,5 | −18 / −3 / +2 |
| Detaylı · Gerçekçi (kolay / orta / zor ülke) | −11,5 / +0,5 / +6,5 | −13 / −5,5 / −1,5 | −22,5 / −2,5 / −2,5 |

   Ülke sınıfı, ülke seçim ekranındaki zorluk etiketiyle aynı hesaptır (`realDifficulty`). Zor ülkelerin kaydırması daha yumuşak çünkü bu ülkeler zaten bütçe açığı ve güçlü komşularla başlıyor. Kaydırma ne kadar büyük görünürse görünsün oyuncu bunu harcama, vergi ve kampanyayla telafi edebilir; uzman bot da bunu yapıyor. Bütçesi rahat olan Dengeli ülkelerde bu yüzden daha büyük değerler gerekti.
6. **Botların ilk saldırısı.** Botlar oyuncuya ilk saldırıyı Kolay'da 24., Orta'da 20., Zor'da 9. aydan önce planlamaz (önceden 15/10/6). Böylece zor ülkeler ilk iki yılda toplu halde işgal edilmiyor.
7. **Hata düzeltmesi.** Dengeli modda oyun kurulumu, destek hedeflerini 57'ye çekerken zorluk farkının %80'ini de siliyordu: Kolay ile Zor arasındaki seçmen farkı fiilen 9 değil 2 puandı. Artık oyuncunun kaydırması kurulumdan etkilenmiyor.

Uzman bot yeni kurallara göre güncellendi: sıradaki oylamaya (seçim ya da güven oylaması) göre hazırlanıyor, ayaklanma eşiğinin altına düşmemek için kampanya yapıyor ve oylamaya yakın harcama kısmıyor.

## Yöntem

- **Ölçüm:** 12 mod × 100 oyun, 200 ülkelik dünya, her oyun en fazla 96 ay. Gerçekçi modda her modun 100 oyunu 34 kolay, 33 orta ve 33 zor sınıf ülkeye bölündü. Ülkeler, o oyun tarzı ve zorlukta ilgili sınıfa düşen ülkelerden rastgele seçildi (nüfusu 5 milyonun üstündekiler; zor sınıf az ülke içerdiği için orada 2 milyon). Örnekler:
  - **Zor sınıf:** Rusya, Afganistan, Kuzey Kore, Yunanistan, Gürcistan, Moldova; Yüzeysel'de ayrıca Kanada, Bulgaristan, Bolivya, Angola, Moğolistan, Sırbistan, Azerbaycan.
  - **Orta sınıf:** Japonya, Mısır, İran, Kolombiya, Ukrayna gibi 39-41 ülke.
  - **Kolay sınıf:** Türkiye, ABD, Çin, Almanya, Brezilya gibi 72-80 ülke.

  Dengeli modda her oyunda rastgele bir ülke oynandı.
- **Kalibrasyon:**
  1. **Kayıt oyunları (1260 oyun).** Bu oyunlarda seçim kaybı oyunu bitirmedi; her ay oylamada kullanılacak destek kaydedildi. Her oyunda kaydırmaya rastgele bir puan eklendi. Böylece kaydırmanın desteğe ne kadar geçtiği ay ay ölçüldü (Gerçekçi'de %60-85; bot farkın bir kısmını telafi ediyor).
  2. **Parametre seçimi.** Bu kayıtlardan sandık sapması, güven oylaması eşiği, ayaklanma ve yıpranma değerleri yıllık hayatta kalma eğrisine göre seçildi. Kaydırmalar 8. yıl hedefine göre ayarlandı.
  3. **Ölçüm ve düzeltme.** Ardından asıl ölçüm koşuldu. Hedeften uzak kalan modların kaydırması iki kez düzeltilip yalnızca o modlar yeniden oynatıldı. Her modun 100 oyunu tek bir ayarla oynandı ve tablodaki ayarlar `config.js`'teki son değerlerin aynısı.
- **Tekrarlanabilirlik:**
  - `node tools/sim/batch.mjs docs/sim/isler-v45.json çıktı.jsonl expert 96` aynı 1200 oyunu (aynı ülkeler ve rastgele tohumlarla) yeniden oynatır.
  - Ardından `node tools/sim/analyze.mjs çıktı.jsonl --per=100 --json=özet.json` ve `node tools/sim/report.mjs özet.json docs/sim/hedefler-v45.json`.
  - Kalibrasyon betikleri: `tools/sim/cal/`.
- **Veriler:**
  - `docs/sim/denge-ozet-v45.json`: özet.
  - `docs/sim/denge-ham-v45.jsonl.gz`: 1200 oyunun ham kaydı.
  - `docs/sim/hedefler-v45.json`: istenen hedef aralıkları.

## Sonuçlar

Tablolarda kalın sayı ölçülen değer, parantez içi istenen aralık. ⚠ işareti aralığın dışını gösterir; tek değer verilen hedeflerde ±2 puan aralık sayıldı.

### Yıllara göre ayakta kalma (%): sonuç (hedef)

| Oyun tarzı · Mod · Zorluk | 1. yıl | 2-3. yıl | 4. yıl (1. seçim) | 6. yıl | 8. yıl (2. seçim) |
|---|---:|---:|---:|---:|---:|
| Yüzeysel · Gerçekçi · Kolay | **100** (100) | **100** (100) | **85** (80-90) | **81** (80-85) | **74** (65-80) |
| Yüzeysel · Gerçekçi · Orta | **100** (100) | **99** (95-100) | ⚠ **69** (60-65) | ⚠ **63** (55-60) | **47** (40-55) |
| Yüzeysel · Gerçekçi · Zor | ⚠ **99** (95) | **88** (85-95) | **46** (40-50) | **35** (35-40) | ⚠ **23** (25-30) |
| Yüzeysel · Dengeli · Kolay | **100** (100) | **100** (100) | **87** (80-90) | ⚠ **86** (80-85) | **78** (65-80) |
| Yüzeysel · Dengeli · Orta | **100** (100) | **94** (90-95) | **65** (60-65) | **57** (55-60) | **48** (40-55) |
| Yüzeysel · Dengeli · Zor | ⚠ **100** (95) | **87** (80-90) | **44** (40-50) | **37** (35-40) | **26** (25-30) |
| Detaylı · Gerçekçi · Kolay | **100** (100) | **100** (100) | **84** (80-90) | **80** (80-85) | **64** (60-75) |
| Detaylı · Gerçekçi · Orta | **100** (100) | ⚠ **96** (90-95) | ⚠ **67** (55-60) | ⚠ **58** (50-55) | ⚠ **46** (35-45) |
| Detaylı · Gerçekçi · Zor | ⚠ **100** (95) | **87** (80-90) | **40** (40-50) | ⚠ **32** (35-40) | **21** (20-25) |
| Detaylı · Dengeli · Kolay | **100** (100) | **100** (100) | ⚠ **77** (80-90) | ⚠ **75** (80-85) | **68** (60-75) |
| Detaylı · Dengeli · Orta | **100** (100) | ⚠ **84** (90-95) | **60** (55-60) | **53** (50-55) | **39** (35-45) |
| Detaylı · Dengeli · Zor | ⚠ **100** (95) | **87** (80-90) | **50** (40-50) | ⚠ **44** (35-40) | ⚠ **19** (20-25) |

### Gerçekçi modda ülke sınıfına göre: 8 yılı tamamlayan · ortalama ay (hedef)

| Oyun tarzı · Zorluk | Kolay ülke | Orta ülke | Zor ülke |
|---|---:|---:|---:|
| Yüzeysel · Kolay | **%91** (%90) · 95 ay (90-96) | **%73** (%60-80) · 86 ay (75-90) | **%58** (%50-60) · 82 ay (55-65) |
| Yüzeysel · Orta | ⚠ **%71** (%75) · 90 ay (70-80) | **%48** (%45-55) · 75 ay (50-60) | ⚠ **%21** (%30-40) · 73 ay (40-50) |
| Yüzeysel · Zor | ⚠ **%29** (%35-40) · 69 ay (50-55) | **%27** (%25-30) · 66 ay (40-50) | **%12** (%10-20) · 57 ay (20-40) |
| Detaylı · Kolay | ⚠ **%82** (%85) · 93 ay (85-96) | **%64** (%60-70) · 88 ay (70-85) | **%45** (%45-55) · 81 ay (50-60) |
| Detaylı · Orta | **%68** (%70) · 88 ay (65-75) | ⚠ **%39** (%40-50) · 80 ay (45-55) | **%30** (%25-35) · 64 ay (35-45) |
| Detaylı · Zor | ⚠ **%29** (%30-35) · 68 ay (40-50) | **%24** (%20-25) · 66 ay (30-40) | ⚠ **%9** (%10-15) · 50 ay (15-35) |

### Mod mod sonuçlar (1200 oyun, her oyun en fazla 96 ay)

| Oyun tarzı · Mod · Zorluk | Oyun | 8 yılı tamamlayan | Ortalama ilerleme (ay) | Seçim kaybı | Güven oylaması | Halk ayaklanması | İşgal | Darbe / maaş |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Yüzeysel · Gerçekçi · Kolay | 100 | **%74** | 87,8 | 22 (%22) | 4 (%4) | - | - | - |
| Yüzeysel · Gerçekçi · Orta | 100 | **%47** | 79 | 44 (%44) | 4 (%4) | - | 5 (%5) | - |
| Yüzeysel · Gerçekçi · Zor | 100 | **%23** | 64 | 51 (%51) | 10 (%10) | 2 (%2) | 14 (%14) | - |
| Yüzeysel · Dengeli · Kolay | 100 | **%78** | 89,5 | 21 (%21) | 1 (%1) | - | - | - |
| Yüzeysel · Dengeli · Orta | 100 | **%48** | 75,6 | 35 (%35) | 6 (%6) | 1 (%1) | 10 (%10) | - |
| Yüzeysel · Dengeli · Zor | 100 | **%26** | 63,5 | 48 (%48) | 7 (%7) | 6 (%6) | 13 (%13) | - |
| Detaylı · Gerçekçi · Kolay | 100 | **%64** | 87,3 | 31 (%31) | 4 (%4) | - | 1 (%1) | - |
| Detaylı · Gerçekçi · Orta | 100 | **%46** | 77,2 | 39 (%39) | 9 (%9) | 2 (%2) | 4 (%4) | - |
| Detaylı · Gerçekçi · Zor | 100 | **%21** | 61,4 | 51 (%51) | 6 (%6) | 1 (%1) | 20 (%20) | 1 |
| Detaylı · Dengeli · Kolay | 100 | **%68** | 84,5 | 30 (%30) | 2 (%2) | - | - | - |
| Detaylı · Dengeli · Orta | 100 | **%39** | 71,6 | 33 (%33) | 7 (%7) | 15 (%15) | 6 (%6) | - |
| Detaylı · Dengeli · Zor | 100 | **%19** | 66,8 | 55 (%55) | 5 (%5) | 13 (%13) | 8 (%8) | - |

### Eksenler

| Grup | Oyun | 8 yılı tamamlayan | Ortalama ay | Seçim kaybı | Güven oylaması | Halk ayaklanması | İşgal |
|---|---:|---:|---:|---:|---:|---:|---:|
| Yüzeysel | 600 | %49 | 76,6 | 221 (%37) | 32 (%5) | 9 (%2) | 42 (%7) |
| Detaylı | 600 | %43 | 74,8 | 239 (%40) | 33 (%6) | 31 (%5) | 39 (%7) |
| Gerçekçi | 600 | %46 | 76,1 | 238 (%40) | 37 (%6) | 5 (%1) | 44 (%7) |
| Dengeli | 600 | %46 | 75,2 | 222 (%37) | 28 (%5) | 35 (%6) | 37 (%6) |
| Kolay | 400 | %71 | 87,3 | 104 (%26) | 11 (%3) | - | 1 (%0) |
| Orta | 400 | %45 | 75,9 | 151 (%38) | 26 (%7) | 18 (%5) | 25 (%6) |
| Zor | 400 | %22 | 63,9 | 205 (%51) | 28 (%7) | 22 (%6) | 55 (%14) |

## Hedeflerin birbiriyle çeliştiği yerler

İstenen tabloların bazı parçaları aynı anda sağlanamaz. Önceliği yıllık hayatta kalma tablosuna ve ülke sınıfı kazanma oranlarına verdim.

1. **Ülke sınıfı tablosundaki ortalama aylar.** Bunlar aynı satırdaki kazanma oranıyla ve yıllık tabloyla matematiksel olarak uyuşmuyor. Örnek: Yüzeysel · Kolay · zor ülke için %50-60 kazanma ve ortalama 55-65 ay isteniyor.
   - Kazananlar 96 ay oynadığına göre yalnızca onlar ortalamaya en az 48 ay katar.
   - Yıllık tabloda Kolay'da ilk 3 yıl kimse kaybetmediğine göre kaybedenler de en erken 48. ayda gider.
   - Bu durumda ortalama en az 70 ay olur.

   Kazanma oranları tutturuldu; ortalama aylar bu yüzden hedefin üstünde.
2. **Zor'da 1. yıl %95.** Ölçümde 99-100 çıktı. İlk yılda %5 kaybı doğal olarak üretecek bir şey yok: yeni hükümetin desteği ilk yıl henüz eşiklerin altına inmiyor, botların ilk saldırısı da 9. aydan sonra. İlk yıl kaybını yapay olarak eklemek (örneğin sebepsiz darbe) oyuncuya haksız gelirdi. Zor'da kayıplar 2. ve 3. yılda başlıyor (2-3. yıl sütunu hedefte: %87-88).
3. **Eksen hedefleri** (8 yıl için Yüzeysel ~%65, Detaylı %55-60). Yıllık tablonun kendi ortalaması Yüzeysel için %49, Detaylı için %43 ediyor. Yıllık tabloya uyuldu: Yüzeysel artık Detaylı'dan 6 puan daha kolay (v4.4'te 21 puan daha zordu).
4. **"Dengeli ülkeler, Gerçekçi'nin kolay ülkeleri gibi davransın."** Yıllık tablo Dengeli ve Gerçekçi için aynı değerleri istiyor; Gerçekçi satırları ise kolay, orta ve zor ülkelerin karışımı. İkisini birden sağlamak mümkün değil. Dengeli, yıllık tablodaki aralıklara oturtuldu. Bu yüzden "Gerçekçi, Dengeli'den zor" farkı genel ortalamada kayboldu (ikisi de %46). Fark artık ülke seçiminde: Gerçekçi'de aynı zorlukta kolay ülke, zor ülkeden 17-50 puan daha sık kazanıyor.
5. **Detaylı · Orta, Gerçekçi.** Ülke sınıfı tablosunun ortalaması (%70/45/30 → %48) yıllık tablonun 35-45 aralığının üstünde. Aradaki bir değer hedeflendi: %46.
6. **Orta'da ilk seçim.** Yüzeysel ve Detaylı Gerçekçi · Orta'da 4. yılda %67-69 hayatta (hedef 55-65), buna karşılık 8. yıl hedefte. Uzman bot ilk seçimden önce desteği toparlamakta çok başarılı; kayıplar ikinci seçime kayıyor. Bunu düzeltmek için yıpranmayı eksiye çevirmek (zamanla kolaylaşan bir oyun) gerekirdi; mantıksız olduğu için yapılmadı.

## Gözlemler

- **Kayıp nedenleri.** Kaybedilen oyunların çoğu hâlâ seçimde bitiyor (1200 oyunda 460).
  - Güven oylaması 65 oyunu bitirdi.
  - İşgal 81 oyunu bitirdi. Bunların çoğu Zor'da ve Gerçekçi zor ülkelerde (Afganistan, Gürcistan, Kuzey Kore).
  - Halk ayaklanması 40 oyunu bitirdi. Bunların çoğu Detaylı · Dengeli'de, seçmeni en talepkâr modda.
  - Darbe ya da maaş krizi 1 oyunu bitirdi.
- **Kampanyalar.** Uzman bot Zor'da çok daha fazla kampanya yapıyor (Detaylı · Dengeli · Zor'da oyun başına 31, Kolay'da 11). Seçmenin talepkârlığı doğrudan bütçeye yansıyor.
- **Kolay modda işgal.** Neredeyse hiç yok (400 oyunda 1). Kolay'da 4. yıldan 6. yıla düşüş güven oylamasından geliyor.

## Önceki ölçüm (v4.4.0)

Aynı yöntemle, denge değişikliği yapılmadan. Gerçekçi'de ülkeler Türkiye/İran/Rusya idi.

| Zorluk | 8 yılı tamamlayan |
|---|---:|
| Kolay | %88 |
| Orta | %70 |
| Zor | %57 |

Kaybın %85'i seçimdeydi ve ilk iki yılda neredeyse hiç kayıp yoktu. Yüzeysel (%61) Detaylı'dan (%82) daha zordu. Ayrıntılı v4.4 tabloları git geçmişinde (`docs/DENGE-ANALIZI.md`, v4.4.1) ve `docs/sim/denge-ozet-v44.json` dosyasında.

### Botun ortalama hamleleri (v4.5, oyun başına)

| Oyun tarzı · Mod · Zorluk | Kampanya | İttifak denemesi / başarı | Hediye | Ticaret ant. | Asker alımı | Terhis | Ekipman | Yatırım | Proje | Tahvil | Fetih emri | Ort. tehdit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Yüzeysel · Gerçekçi · Kolay | 3,8 | 1,4 / 1 | 1,9 | 4,6 | 2,5 | 4,4 | 1,4 | 3,4 | 0 | 0 | 0,5 | 0,11 |
| Yüzeysel · Gerçekçi · Orta | 7,2 | 1,3 / 1 | 2,1 | 4,2 | 4,5 | 6,9 | 0,9 | 1,3 | 0 | 0 | 0,3 | 0,19 |
| Yüzeysel · Gerçekçi · Zor | 12,5 | 1,3 / 1 | 2,2 | 4,5 | 2,5 | 4,7 | 0,9 | 1,1 | 0 | 0 | 0,3 | 0,2 |
| Yüzeysel · Dengeli · Kolay | 3,9 | 1,4 / 1 | 3,6 | 3,6 | 3,9 | 7,5 | 2,8 | 9,2 | 0 | 0 | 0 | 0,18 |
| Yüzeysel · Dengeli · Orta | 7,6 | 1,5 / 1 | 4,1 | 4,5 | 5,3 | 8 | 1,9 | 2 | 0 | 0 | 0,1 | 0,29 |
| Yüzeysel · Dengeli · Zor | 10,6 | 1,4 / 1 | 2,6 | 3,8 | 2,9 | 8 | 1,2 | 0,9 | 0 | 0 | 0,1 | 0,27 |
| Detaylı · Gerçekçi · Kolay | 10,8 | 1,4 / 1 | 3,9 | 5,7 | 1,6 | 5,7 | 1,3 | 5,2 | 2,8 | 2,4 | 0,5 | 0,16 |
| Detaylı · Gerçekçi · Orta | 18,5 | 1,4 / 1 | 5,1 | 6 | 2,5 | 8,4 | 0,9 | 1,9 | 1,3 | 4 | 0,3 | 0,28 |
| Detaylı · Gerçekçi · Zor | 20,2 | 1,5 / 1 | 5,1 | 6,4 | 2,4 | 7,4 | 1,1 | 0,3 | 1,2 | 3,7 | 0,2 | 0,33 |
| Detaylı · Dengeli · Kolay | 11,1 | 1,5 / 1 | 3,8 | 3,8 | 1,3 | 7,1 | 2,6 | 5,7 | 3,9 | 2,1 | 0 | 0,17 |
| Detaylı · Dengeli · Orta | 23,2 | 1,4 / 1 | 5,8 | 5 | 2,3 | 8,4 | 2,5 | 1,8 | 2,1 | 3,4 | 0 | 0,29 |
| Detaylı · Dengeli · Zor | 31 | 1,4 / 1 | 4,4 | 3,9 | 1,6 | 7,2 | 1,3 | 1,4 | 2,1 | 4,5 | 0 | 0,26 |
