# Denge analizi: 12 mod × 100 bot oyunu (v4.4.0)

Bu belge, "akıllı bir oyuncu 100 oyunun kaçını kazanır?" sorusunu 1200 simülasyonla yanıtlar ve oyunun dengesine dair somut öneriler verir.
Oyun kodunda bu analiz sonucunda **hiçbir denge değişikliği yapılmadı**; öneriler uygulanmayı bekliyor.

## Kısa cevap

"Kazanmak" burada **8 yıl (96 ay) iktidarda kalmak**, yani 48. ve 96. aydaki iki seçimi de atlatmak demek. Oyunun bir bitiş çizgisi olmadığı için (dünya hâkimiyeti pratikte ulaşılmaz) en anlamlı ölçü bu.

| Zorluk | 100 oyunda kazanılan | Ortalama ilerleme |
|---|---:|---:|
| Kolay | **88** | 92 ay |
| Orta | **70** | 86 ay |
| Zor | **57** | 77 ay |

- **Yüzeysel** tarz (%61), **Detaylı** tarzdan (%82) belirgin şekilde daha zor. Adlarının çağrıştırdığının tersi.
- **Gerçekçi** mod (%65), **Dengeli** moddan (%78) daha zor; fark ülke seçiminden geliyor.
- Kaybedilen 343 oyunun **292'si seçimle** (219'u ilk seçimde, 73'ü ikincide), **51'i işgalle** bitti. Darbe, maaş krizi veya iflasla biten oyun **sıfır**.
- İlk iki yılda neredeyse hiç kimse kaybetmiyor (24. ayda hayatta kalma %91–100). Oyun 48. aydaki ilk seçimde karara bağlanıyor.

## Yöntem

- **Modlar:** Oyun tarzı (Yüzeysel/Detaylı) × Mod (Gerçekçi/Dengeli) × Zorluk (Kolay/Orta/Zor) = 12 mod, her biri 100 oyun, 200 ülkelik dünya.
- **Gerçekçi mod:** Ülke seçimindeki zorluk etiketine göre üç temsilci ülke seçildi ve 100 oyun üçe bölündü: kolay ülke **Türkiye** (34 oyun), orta ülke **İran** (33), zor ülke **Rusya** (33). Üçü de büyük, sık seçilecek ülkeler.
- **Dengeli mod:** Bütün ülkeler eşit zorlukta olduğu için her oyunda rastgele bir ülke.
- **Başlangıç:** v4.4 kuralıyla oyuncu ittifaksız, düşmansız ve bütün ülkelerin görüşü nötr başlar.
- **Uzman bot** (`tools/sim/policies.js`, `POLICIES.expert`): her ay oyuncunun arayüzden yapabildiği hamleleri yapar, kural dışı hiçbir şey yapmaz. Öncelik sırası:
  1. Devlet batmasın, maaşlar ödensin. Açıkta önce tehdit düşükse ordu küçültülür, sonra az oy getiren harcama kısılır, en son vergi artar. Seçime 24 aydan az kala vergi %33'ü geçmez; Detaylı'da gerekirse tahvil çıkarılır.
  2. Ordu sadakati %40'ın altına inerse maaş artırılır, gerekirse kampanya yapılır.
  3. Seçim: bütçe rahatsa en mutsuz kesimin harcaması artırılır. Seçime 14 ay kala destek %57'nin altındaysa oy başına en verimli kampanya seçilir. Detaylı'da seçim vaadi verilir.
  4. Savunma ve diplomasi: komşuların zayıf bölgemize saldırı şansı ölçülür (zorluk avantajı dahil). Tehdit varsa asker, savunma ekipmanı, sahil güvenliği ve seferberlik. Güçlü bir ittifaka girilir, tehlikeli komşuya hediye verilir, ticaret anlaşmaları yapılır, barış teklifleri kabul edilir.
  5. Büyüme: yatırımlar, en kısa sürede kendini ödeyen proje, lojistik.
  6. Fetih: yalnızca tehdit düşükken ve kazanma şansı %85'in üzerindeyse.
- **Sınır:** Her oyun en fazla 96 ay oynandı (iki seçim). Daha uzun koşmuş ilk oyunlar 96. ayda kesildi.
- **Veriler:** `docs/sim/denge-ozet-v44.json` (özet), `docs/sim/denge-ham-v44.jsonl.gz` (koşulan bütün oyunlar; analize her hücreden iş listesi sırasıyla hedef sayıda oyun alındı), `docs/sim/isler-A.json` ve `isler-B.json` (iş listeleri ve tohumlar).
- **Tekrarlanabilirlik:** `node tools/sim/batch.mjs <iş listesi> <çıktı> expert 96`, sonra `node tools/sim/analyze.mjs <çıktılar> --per=100 --jobs=docs/sim/isler-A.json,docs/sim/isler-B.json --json=özet.json` ve `node tools/sim/report.mjs özet.json`.

**Sınırlamalar.** Bot sezgisel bir oyuncudur. Çok iyi bir insan özellikle seçim öncesi bütçe döngüsünde daha iyi, savaş ve fetihte farklı oynayabilir; bot neredeyse hiç fetih yapmaz (oyun başına 0–0,8 emir). Gerçekçi modda her zorluk sınıfı tek ülkeyle temsil edildi. Ülke başına 33–34 oyun olduğu için ülke satırlarında ±10 puanlık oynama normaldir.

### Mod mod sonuçlar (1200 oyun, her oyun en fazla 96 ay)

| Oyun tarzı · Mod · Zorluk | Oyun | 8 yılı tamamlayan | Ortalama ilerleme (ay) | Medyan (ay) | Seçim kaybı | İşgal | Maaş/darbe |
|---|---:|---:|---:|---:|---:|---:|---:|
| Yüzeysel · Gerçekçi · Kolay | 100 | **%75** | 90,2 | 96 | 25 (%25) | – | – |
| Yüzeysel · Gerçekçi · Orta | 100 | **%38** | 76,3 | 96 | 62 (%62) | – | – |
| Yüzeysel · Gerçekçi · Zor | 100 | **%31** | 65,8 | 48 | 69 (%69) | – | – |
| Yüzeysel · Dengeli · Kolay | 100 | **%85** | 90,7 | 96 | 15 (%15) | – | – |
| Yüzeysel · Dengeli · Orta | 100 | **%73** | 83,5 | 96 | 20 (%20) | 7 (%7) | – |
| Yüzeysel · Dengeli · Zor | 100 | **%66** | 81,1 | 96 | 19 (%19) | 15 (%15) | – |
| Detaylı · Gerçekçi · Kolay | 100 | **%100** | 96 | 96 | – | – | – |
| Detaylı · Gerçekçi · Orta | 100 | **%86** | 94,1 | 96 | 14 (%14) | – | – |
| Detaylı · Gerçekçi · Zor | 100 | **%60** | 81,1 | 96 | 40 (%40) | – | – |
| Detaylı · Dengeli · Kolay | 100 | **%92** | 92,6 | 96 | 8 (%8) | – | – |
| Detaylı · Dengeli · Orta | 100 | **%81** | 88,7 | 96 | 12 (%12) | 7 (%7) | – |
| Detaylı · Dengeli · Zor | 100 | **%70** | 80,5 | 96 | 8 (%8) | 22 (%22) | – |

### Yıllara göre ayakta kalma (%)

| Oyun tarzı · Mod · Zorluk | 1. yıl | 2. yıl | 4. yıl (1. seçim) | 6. yıl | 8. yıl (2. seçim) |
|---|---:|---:|---:|---:|---:|
| Yüzeysel · Gerçekçi · Kolay | 100 | 100 | 88 | 88 | 75 |
| Yüzeysel · Gerçekçi · Orta | 100 | 100 | 59 | 59 | 38 |
| Yüzeysel · Gerçekçi · Zor | 100 | 100 | 37 | 37 | 31 |
| Yüzeysel · Dengeli · Kolay | 100 | 100 | 89 | 89 | 85 |
| Yüzeysel · Dengeli · Orta | 100 | 98 | 76 | 76 | 73 |
| Yüzeysel · Dengeli · Zor | 99 | 97 | 75 | 74 | 66 |
| Detaylı · Gerçekçi · Kolay | 100 | 100 | 100 | 100 | 100 |
| Detaylı · Gerçekçi · Orta | 100 | 100 | 96 | 96 | 86 |
| Detaylı · Gerçekçi · Zor | 100 | 100 | 69 | 69 | 60 |
| Detaylı · Dengeli · Kolay | 100 | 100 | 93 | 93 | 92 |
| Detaylı · Dengeli · Orta | 100 | 100 | 87 | 85 | 81 |
| Detaylı · Dengeli · Zor | 100 | 91 | 76 | 74 | 70 |

### Gerçekçi modda ülke zorluğuna göre (her biri 100 oyun)

| Oyun tarzı · Zorluk | Türkiye (kolay ülke) | İran (orta ülke) | Rusya (zor ülke) |
|---|---:|---:|---:|
| Yüzeysel · Kolay | %100 · ort. 96 ay | %100 · ort. 96 ay | %24 · ort. 79 ay |
| Yüzeysel · Orta | %79 · ort. 96 ay | %24 · ort. 68 ay | %9 · ort. 64 ay |
| Yüzeysel · Zor | %85 · ort. 96 ay | %6 · ort. 52 ay | %0 · ort. 48 ay |
| Detaylı · Kolay | %100 · ort. 96 ay | %100 · ort. 96 ay | %100 · ort. 96 ay |
| Detaylı · Orta | %100 · ort. 96 ay | %94 · ort. 96 ay | %64 · ort. 90 ay |
| Detaylı · Zor | %100 · ort. 96 ay | %79 · ort. 92 ay | %0 · ort. 55 ay |

### Eksenler

| Grup | Oyun | 8 yılı tamamlayan | Ortalama ay | Seçim kaybı | İşgal |
|---|---:|---:|---:|---:|---:|
| Yüzeysel | 600 | %61 | 81,3 | 210 (%35) | 22 (%4) |
| Detaylı | 600 | %82 | 88,8 | 82 (%14) | 29 (%5) |
| Gerçekçi | 600 | %65 | 83,9 | 210 (%35) | – |
| Dengeli | 600 | %78 | 86,2 | 82 (%14) | 51 (%9) |
| Kolay | 400 | %88 | 92,4 | 48 (%12) | – |
| Orta | 400 | %70 | 85,6 | 108 (%27) | 14 (%4) |
| Zor | 400 | %57 | 77,1 | 136 (%34) | 37 (%9) |

### Dengeli modda ülke büyüklüğü

| Başlangıç | Oyun | 8 yılı tamamlayan | Ortalama ay | İşgal |
|---|---:|---:|---:|---:|
| tek bölge | 600 | %78 | 86,2 | 51 (%9) |

### Botun ortalama hamleleri (oyun başına)

| Oyun tarzı · Mod · Zorluk | Kampanya | İttifak denemesi / başarı | Hediye | Ticaret ant. | Asker alımı | Terhis | Ekipman | Yatırım | Proje | Tahvil | Fetih emri | Ort. tehdit |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Yüzeysel · Gerçekçi · Kolay | 6,7 | 1,3 / 1 | 3,7 | 8,3 | 1,7 | 7,5 | 0,4 | 1,3 | 0 | 0 | 0,8 | 0,12 |
| Yüzeysel · Gerçekçi · Orta | 10,3 | 1,4 / 1 | 2,3 | 7,1 | 3,3 | 8,8 | 0 | 0,8 | 0 | 0 | 0,6 | 0,16 |
| Yüzeysel · Gerçekçi · Zor | 8,2 | 1,6 / 1 | 3,9 | 7,9 | 2,4 | 7,4 | 0 | 0,4 | 0 | 0 | 0,5 | 0,18 |
| Yüzeysel · Dengeli · Kolay | 5,6 | 1,6 / 1 | 3 | 2,7 | 2,3 | 7,1 | 3,2 | 8,3 | 0 | 0 | 0 | 0,15 |
| Yüzeysel · Dengeli · Orta | 4,6 | 1,5 / 1 | 4,3 | 4 | 4,3 | 7,8 | 2 | 3,1 | 0 | 0 | 0,1 | 0,27 |
| Yüzeysel · Dengeli · Zor | 5 | 1,4 / 1 | 4,4 | 4,9 | 3,3 | 7,4 | 1,8 | 1,8 | 0 | 0 | 0,1 | 0,25 |
| Detaylı · Gerçekçi · Kolay | 9,9 | 1,2 / 1 | 7,5 | 9,8 | 0,4 | 5,8 | 0,3 | 1,5 | 2,7 | 2,3 | 0,4 | 0,11 |
| Detaylı · Gerçekçi · Orta | 21,4 | 1,3 / 1 | 5,6 | 8,4 | 0,7 | 6,7 | 0 | 1 | 1,9 | 3,6 | 0,1 | 0,13 |
| Detaylı · Gerçekçi · Zor | 20,4 | 1,2 / 1 | 6,6 | 9 | 0,8 | 5,8 | 0 | 0,7 | 1,6 | 3,4 | 0,1 | 0,15 |
| Detaylı · Dengeli · Kolay | 2,5 | 1,5 / 1 | 3,3 | 3,1 | 1,3 | 5,4 | 2,1 | 13,6 | 4,4 | 0,9 | 0 | 0,13 |
| Detaylı · Dengeli · Orta | 6,2 | 1,4 / 1 | 6,5 | 5,3 | 2,9 | 7 | 2,6 | 6 | 3,1 | 1,9 | 0 | 0,26 |
| Detaylı · Dengeli · Zor | 7,3 | 1,5 / 1 | 8,1 | 5,8 | 2,5 | 6,6 | 1,5 | 2,6 | 2,5 | 2,5 | 0 | 0,31 |


## Bulgular ve dengeleme önerileri

### 1. Oyun yalnızca seçim sandığında kaybediliyor
1200 oyunda tek bir darbe, maaş krizi ya da iflas olmadı. Kaybedilen oyunların %85'i seçimde bitti; seçim kayıplarının da %75'i daha ilk seçimde geldi. İlk 24 ayda oyuncu hiçbir modda gerçek bir tehlikeyle karşılaşmıyor.

Seçimi kaybeden oyunlarda destek daha **ilk yılın sonunda %48** civarında ve ikinci yıl **%43'e** iniyor. Kazanılanlarda %56'dan başlayıp yükseliyor. Yani sonuç büyük ölçüde başlangıç bütçesiyle belirleniyor; oyuncunun 3. ve 4. yılda yaptıkları az fark yaratıyor.

**Öneri:** Orta oyuna gerilim ekle. Seçimler arasında ara seçim veya güven oylaması gibi bir kontrol noktası, ya da darbe ve grev riskinin gerçekten gerçekleşebileceği eşikler. Ayrıca ilk yıl için oyuncuya bütçe toparlama süresi tanıyan bir "balayı" etkisi düşünülebilir: ilk 12 ay destek kaybı yarıya inebilir.

### 2. Zorluk farkının neredeyse tamamı tek bir ayardan geliyor
`DIFFS.ap` (engine/config.js) her toplum kesiminin destek hedefini doğrudan kaydırıyor: Kolay **+4**, Orta **−2**, Zor **−5**. Kolay'dan Orta'ya geçiş tek başına 6 puanlık kalıcı bir kayıp. Eşik %50 ve başlangıç desteği %53–57 olduğu için bu fark belirleyici oluyor. İlk yıl sonu ortalama destek Kolay'da 57,3, Orta'da 53,9, Zor'da 52,6.

En çarpıcı örnek İran'ı Yüzeysel tarzda oynamak: Kolay'da %100, Orta'da %24, Zor'da %6.

**Öneri:** Basamakları yumuşat (örneğin +3 / −1 / −3). Zorluğu daha çok botların davranışına yükle (saldırı sıklığı, istihbarat, ittifak ortaklığı); bu ayarlar zaten var. Böylece Zor mod "seçmen sana baştan kızgın" değil, "dünya daha tehlikeli" anlamına gelir.

### 3. "Yüzeysel" tarz, "Detaylı"dan daha zor
Yüzeysel'de 100 oyunun 61'i, Detaylı'da 82'si kazanıldı. Bunun iki nedeni var:
- Yüzeysel'de tahvil, proje ve seçim vaadi yok. Açık veren bir ülkenin seçmeni kızdırmadan bütçeyi kapatacak aracı kalmıyor.
- Destek Yüzeysel'de hedefine daha hızlı yaklaşıyor (ayda %15, Detaylı'da %9). Kötü bir başlangıç daha çabuk sandığa yansıyor.

**Öneri:** Yüzeysel'e tek düğmelik basit bir borçlanma ("acil kredi") ekle ya da desteğin yaklaşma hızını %10–12'ye çek. Yüzeysel tarzın yeni oyunculara yönelik olduğu düşünülürse, Kolay–Yüzeysel'in en az Kolay–Detaylı kadar kazanılabilir olması beklenir. Şu an Gerçekçi modda %75'e %100.

### 4. Gerçekçi modda Rusya neredeyse oynanamıyor
Rusya'nın kazanma oranları:

| Zorluk | Yüzeysel | Detaylı |
|---|---:|---:|
| Kolay | %24 | %100 |
| Orta | %9 | %64 |
| Zor | %0 | %0 |

Neden: Rusya başlangıçta gelirinin **%41'i kadar açık** veriyor ve ordu gideri gelirin **%40'ı**. Bot orduyu küçültüp açığı kapatmaya çalışsa da ilk seçime kadar destek %40–45'te kalıyor. İran da benzer bir durumda: açık %22, ordu gideri %21.

"Zor ülke" etiketi doğru çalışıyor, sıralama tutarlı (Türkiye > İran > Rusya). Ancak Zor zorlukta %0, hiçbir stratejiyle kazanılamaz demek.

**Öneri:** Gerçekçi modda başlangıç açığını gelirin %15–20'siyle sınırla ya da ordu bakımını ilk 24 ay için indirimli başlat. Zor ülkenin seçim ekranında neden zor olduğunu bir satırla göster (örneğin "ordu gideri bütçenin %40'ı").

### 5. Dengeli modda tehlike işgal
Dengeli modda işgalle biten oyunlar Kolay'da 0, Orta'da 14, Zor'da 37 (200 oyunda). İşgallerin çoğu 14. ile 48. ay arasında geliyor. Bu, Zor modun "dünya tehlikeli" tarafının çalıştığını gösteriyor; Gerçekçi modda büyük ülkeler seçildiği için işgal hiç görülmedi.

Dengeli modda kazanılamayan ülkeler arasında Afganistan, Kazakistan, Kırgızistan, Laos, Paraguay ve Litvanya var: güçlü komşular arasında sıkışmış ülkeler. Örneklem ülke başına 3–4 oyun olduğu için bu yalnızca bir işaret.

**Öneri:** Dengeli mod "her ülke eşit zorlukta" diyor ama coğrafya eşitlenmiyor. Komşu tehdidini de dengeleme hesabına kat ya da seçim ekranında "tehlikeli komşular" uyarısı göster.

### 6. Kampanyalarla seçim "satın alınabiliyor"
Detaylı · Gerçekçi · Orta/Zor modlarında bot oyun başına **20'den fazla** medya kampanyası yapıyor ve bu modlar %60–86 kazanılıyor. Kampanyalar kısa süreli ama bekleme süreleri dolunca üst üste tekrarlanabiliyor. Seçim öncesi 12 ayı kampanyayla doldurmak en güvenilir strateji.

**Öneri:** Aynı kampanyanın 24 ay içinde tekrarında etkiyi azalt (örneğin her tekrarda −%30) ya da seçimden önceki 6 ayda kampanya maliyetini artır.

### 7. İttifaka girmek çok kolay
Oyuncu artık ittifaksız ve nötr ilişkilerle başlıyor. Yine de bot neredeyse her oyunda **ilk bir-iki denemede** bir ittifaka giriyor (kabul şansı görüş 0'da bile %30 ile başlıyor, güç farkı ve komşu tehdidiyle artıyor).

**Öneri:** Nötr görüşte temel şansı %15–20'ye çek ya da ilk ittifak için birkaç ay iyi ilişki (hediye, ticaret anlaşması) şartı koy. "Dış ilişkilere sıfırdan başla" kuralı böylece daha anlamlı olur.

### 8. Yatırımların geri ödeme süreleri
Aşağıdaki tablo, her yatırımın kendini kaç ayda ödediğini gösteriyor (`node tools/sim/roi.mjs real`, Gerçekçi mod, Detaylı, Orta). ∞: parasal getirisi yok (destek veya mühimmat sağlıyor). –: o ülkede yapılamıyor.

| Yatırım | Türkiye | İran | Rusya | Almanya | Kenya | Brezilya |
|---|---:|---:|---:|---:|---:|---:|
| Tarım yatırımı | 41 | 40 | 41 | 41 | 67 | 30 |
| Turizm yatırımı | 47 | 43 | 41 | 48 | 64 | 40 |
| İhracat yatırımı | 65 | 66 | 49 | 58 | 101 | 53 |
| Sulama | 38 | 84 | 62 | 39 | 88 | 20 |
| Makineleşme | 43 | 59 | 46 | 44 | 69 | 35 |
| Sera | 55 | – | 68 | 57 | – | 43 |
| Gıda sanayii | 43 | 83 | 83 | 45 | 168 | 21 |
| Balıkçılık | 65 | – | 69 | 66 | – | – |
| Okul | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| Üniversite | 310 | 261 | 262 | 307 | 2785 | 223 |
| Meslek okulu | 30 | 27 | 27 | 30 | 50 | 25 |
| Yol | 57 | 52 | 52 | 57 | 98 | 48 |
| Demiryolu | 62 | 57 | 56 | 61 | 105 | 52 |
| Elektrik şebekesi | 52 | 51 | 51 | 52 | 75 | 48 |
| Konut | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| Kentsel dönüşüm | 107 | – | 97 | 106 | – | 89 |
| Savunma sanayii | 104 | 92 | 96 | 101 | 114 | 99 |
| Mühimmat fabrikası | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| Yeni liman | 42 | 35 | 65 | 55 | 42 | 65 |
| Liman yükseltme | 30 | – | 46 | 88 | – | – |
| Ticaret gemisi | 42 | – | 115 | 82 | – | – |
| Tır | 32 | 64 | 55 | 50 | 81 | 80 |
| Yeni havalimanı | 100 | 104 | 104 | 92 | 19 | 117 |
| Kargo uçağı | 31 | 72 | 42 | 39 | – | – |
| Güneş santrali | 66 | 64 | 89 | 69 | 28 | 42 |
| Rüzgâr santrali | 33 | 40 | 43 | 34 | 32 | 41 |
| Hidroelektrik | 33 | – | – | 34 | – | 41 |
| Güneş santrali 4→5 yükseltme | 33 | 32 | 45 | 34 | 14 | 21 |
| Kargo uçağı yükseltme | – | – | – | 33 | – | – |

Göze çarpanlar:
- **Meslek okulu Kenya dışında her ülkede 25–30 ayda** (Kenya'da 50) kendini ödüyor. En ucuz ve en hızlı kalem, üstelik işçi desteği de veriyor; her oyuncunun ilk yapacağı şey bu. **Öneri:** maliyet katsayısını 0,6'dan 0,8'e çıkar ya da verim etkisini %4'ten %3'e indir.
- **Kenya'da yeni havalimanı 19 ayda, güneş santrali yükseltmesi 14 ayda** kendini ödüyor. Diğer ülkelerde bu süreler 92–117 ve 21–45 ay. Fakir ve turistik ülkelerde havalimanının turizm getirisi maliyete göre çok yüksek kalıyor; bu tam da "havalimanı bu kadar ucuz olursa herkes yapar" durumu. **Öneri:** havalimanı maliyetine ekonomi büyüklüğünden bağımsız bir taban koy ya da turizm getirisini ülke gelirine oranla sınırla. Santral yükseltme maliyetinin seviyeyle artışını dikleştir.
- **Brezilya'da sulama 20, gıda sanayii 21 ayda** dönüyor (diğerlerinde 38–168). Tarım ülkesi için mantıklı, ama ortalamanın iki katı hızlı.
- **Üniversite 223–310 ay** (Kenya'da 2785) — parasal olarak hiç dönmüyor. Değeri araştırma puanı ve destek; bu değer oyuncuya görünmüyorsa üniversite "boşa para" gibi görünür. **Öneri:** araştırma puanının neye yaradığını kartta göster ya da maliyeti düşür.
- Rusya'da ticaret gemisi 115 ayda dönüyor; uzak ve donmuş limanlar için gerçekçi, sorun değil.

## Özetle öncelik sırası

1. **Zorluk basamakları** (`DIFFS.ap` +4/−2/−5 → +3/−1/−3): en büyük etki, tek satır.
2. **Yüzeysel tarza basit borçlanma** ya da daha yavaş destek değişimi: Yüzeysel'in Detaylı'dan zor olması tasarım niyetine ters.
3. **Gerçekçi modda başlangıç açığına tavan**: Rusya ve İran gibi ülkeler oynanabilir hâle gelir.
4. **Orta oyuna gerilim**: ilk seçime kadar boş geçen 4 yıl.
5. Meslek okulu, fakir ülkede havalimanı ve santral yükseltmesi maliyetleri; kampanya tekrarı; ittifak kabul şansı.

Bu değişikliklerden sonra aynı tarama tekrar koşturulup sonuçlar karşılaştırılabilir.
