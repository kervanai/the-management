# Mimari

## Genel bakış

Oyun, ortak global kapsamı paylaşan klasik `<script>` dosyalarından oluşur. Yükleme sırası `src/manifest.json` içindedir:

```
data  >  i18n  >  engine  >  ui  >  main.js
```

- **data/**: statik veri (harita yolları ve komşuluklar `MAP`, 2026 ülke verileri `D26`, boğazlar, gerçekçi bloklar, kıyı uzunlukları `COAST_KM`, maden görselleri, logo).
- **i18n/**: `t(anahtar, parametreler)` ve `STR.tr` / `STR.en` metinleri. Parametre önekleri biçimi belirler: `n*` ülke adı + bayrak, `r*` bölge adı, `m*` para, `x/y` sayı, `g` emtia, `e` ekipman, `b` blok, `s` ondalık.
- **engine/**: oyun kuralları. DOM kullanmaz; `tools/sim/engine.mjs` motoru Node `vm` içinde çalıştırır.
- **ui/**: ekranlar. Her sekme `openSheet(başlık, html)` ile alt paneli doldurur, ardından düğmeleri bağlar. Onay pencereleri `act(başlık, satırlar, yap, geriAl)`.
- **Görünüm (v4.4)**: renkler yalnızca `styles/theme.css` değişkenlerindedir (`:root` açık tema, `html.night` gece modu; `ui/theme.js` sınıfı açar/kapatır). `ui/icons.js` bir MutationObserver ile DOM'a eklenen her metindeki emojiyi çizgi ikona (`<svg class="lic">`), emoji bayrağı vektör bayrağa çevirir; `.noico` sınıflı öğeler ve `input/select/option` atlanır. `data/flags.js` bayrakları 30×20 tuvalde katmanlı bir çizim diliyle tanımlar; `flagSVG(iso,boy)` arayüz bayrağı, `terrBox(bölge)` haritada bayrak deseninin oturacağı kutuyu verir.
- **Sekmeler (v4.4.1)**: `ui/tabs44.js` `renderTab`'ı yönetir. Alt menü 5 sekme; Devlet (`stateSeg`: gov/people) ve Finans (`finSeg`: fin/market) bölümlü. `withSeg` mevcut sekme çizicisinin içeriğinin başına bölüm seçicisini ekler. Gazete (`renderPaper`, `paperSeg`: nat/world) ve ay sonu onayı da burada.
- **Kayıt**: `ui/saves.js`. Her ay sonunda `saveMonth()` (başlıkta ✓ Kaydedildi), her `refresh()` sonrasında ve sayfa gizlenince `save()`. En son oynanan kayıt `the-management-last` anahtarında; ana menüdeki "Devam et" onu açar.

## Veri modeli

```
REG[i]          statik bölge verisi (buildStatic): ad, nüfus, gelişmişlik, özellikler, kıyı, kıyı uzunluğu, liman kalitesi (pqR) ...
S               kaydedilen oyun durumu
  S.opt         {size, diff, mode:'bal'|'real', cx:'s'|'c'}
  S.reg[i]      dinamik bölge: o (sahip), home, pop, ctrl, dev, fort, dep (konuşlu asker), pj (projeler), fac (tesisler)
  S.nat[id]     ülke (id = başkent bölgesinin numarası): treasury, army, elite, eq, inv, politikalar, ap (memnuniyet), trk (tır), act (aylık işlemler) ...
  S.log         bildirimler
  S.plans       botların oyuncuya saldırı planları (hid: istihbaratla görülmeyen)
  S.orders      oyuncunun sefer emirleri
```

### Tesisler (v4.2)

`S.reg[i].fac` dizisi; her eleman `{k, lv, b, up, u, um, iv}`:

| k | Tesis | Birim (u) |
|---|---|---|
| `port` | Ticaret limanı | ticaret gemileri `{v:null | {to, mo, back, pay}}` |
| `apt` | Havalimanı | kargo uçakları `{lv}` |
| `lnd` | Kara üssü | (yok; konuşlanma kapasitesi) |
| `nav` | Deniz üssü | savaş gemileri `{lv}` |
| `afb` | Hava üssü | savaş uçakları `{lv}` |
| `sol` `wnd` `hyd` `nuc` | Enerji santralleri | (yok; üretim seviyeye bağlı) |

- `b`: hazır olacağı ay, `up`: süren yükseltmenin biteceği ay, `um`: tesiste birim işlemi yapılan son ay.
- `n.act[k]`: o kategoride tesis işlemi yapılan son ay (ayda 1 kuralı).
- Sabitler ve kapasiteler: `src/engine/logistics.js` (`FAC`, `UNIT`, `TRUCK_*`, `SHIP_X` ...) ve `src/engine/bases.js`.

## Tur akışı

```
endMonth()
  oyuncu seferleri (attack)
  ittifak yardım taleplerinin cevabı (resolveAidRequests)
  S.month++
  nextMonthCore()           IN_TURN = true
    emtia fiyatları, v4WorldStep (gıda/petrol, faiz, abluka)
    her ülke: econ() > hazine, enflasyon, memnuniyet (oyuncu) / aiEconomy (bot: ekonomi, lojistik, üsler, kartlar)
              v4NationStep > gıda, kredi notu, sömürge, logiStep (inşaat, sefer dönüşü, otomatik rota)
    her bölge: nüfus, kontrol, isyan, projeler, işgal merdiveni
    aiWars (botların saldırıları ve oyuncuya planlar), diplomasi, AI Direktörü, seçim vaatleri
    rastgele olay, siyaset (seçim ve sandık sapması, güven oylaması, halk ayaklanması, darbe)
  aylık bilanço defteri (ledClose/ledOpen)
```

`econ(n)` bir ülkenin aylık gelir ve giderlerini hesaplar ve her yerde (arayüz, botlar, tahminler) kullanılır. Gemi gelirleri dönüş ayında tek seferde gelir: `IN_TURN` sırasında o ayın dönüşleri, arayüzde bir sonraki ayın dönüşleri gösterilir.

## Denge ayarları

| Nerede | Ne |
|---|---|
| `engine/config.js` `BAL` (v4.5) | yalnızca oyuncu için: seçmen kesimlerinin destek hedefi kaydırması (Dengeli: tarz × zorluk; Gerçekçi: tarz × zorluk × ülke sınıfı), iktidar yıpranması (`fat`, yıl başına puan, en fazla `fatCap`), sandık sapması (`sigma`), seçimden 24 ay sonraki güven oylaması eşiği (`conf`), halk ayaklanması (`riot.t` eşik, `riot.p` aylık ihtimal). Ülke sınıfı `S.pcls` = `realDifficulty` (seçim ekranındaki etiket). Kurulumdaki Dengeli mod dengelemesi (`apOff`) bu kaydırmayı silmez (`CALIB` sırasında oyuncu da `DIFFS.ap` kullanır). |
| `engine/config.js` `DIFFS` | zorluk: bot saldırı sıklığı ve eşikleri, oyuncuya karşı üstünlük (`edge`), istihbarat (`spy`), seferberlik (`mob`), hazırlık (`prep`), müttefik katılımı (`join`), yatırım hızı (`build`) |
| `engine/logistics.js` | tesis ve birim fiyatları, bakım, ihracat katsayıları, liman hizmet geliri |
| `engine/energy.js` `PWR` | santral üretimi, maliyet, bakım, seviye maliyet artışı |
| `engine/bases.js` | kara üssü kapasitesi, hava gücü çarpanı, donanma üstünlüğü |
| `engine/modes.js` | Yüzeysel/Detaylı tempo, asker alım/terhis sınırları, politika faizi |
| `engine/projects.js` `PROJ` | proje maliyet, süre, etki |

Değişiklikten sonra `npm run sim -- 120 8 active` ve `passive` ile karşılaştır. Geniş denge taraması için `node tools/sim/batch.mjs <işler.json> <çıktı.jsonl> expert 96` (uzman bot, kaldığı yerden devam eder; iş listesi ve sonuç formatı dosyanın başında). Son tarama: docs/DENGE-ANALIZI.md. Yatırım getirileri için `node tools/sim/roi.mjs real` (her yatırımın geri ödeme süresi, ülke ülke). Ölçütler: hayatta kalma oranı, başlangıç ve 24. ay net/gelir oranı, 47. ay destek, maruz kalınan istila sayısı.

## Kayıt uyumluluğu

- Kayıt anahtarları: `the-management-slots` (liste) ve `the-management-slot-<id>`.
- `normalizeState()` (engine/diplomacy.js) eski kayıtlara yeni alanları ekler; `migrate.js` v4.2 harita birleşmesini (200 > 199 bölge) ve eski liman/filo/hava ekipmanını yeni tesis modeline taşır.
