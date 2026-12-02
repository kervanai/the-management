# The Management: Rule the World

Dünya haritası üzerinde ülke yönettiğin, çevrimdışı çalışan 2 boyutlu bir mobil strateji oyunu. Her tur bir ay: vergiyi, bütçeyi, halkın memnuniyetini, ekonomiyi, limanları, orduyu ve diplomasiyi sen yönetirsin.

- Tamamen tarayıcıda çalışır; sunucu, hesap ya da internet gerekmez.
- Mobil öncelikli (iPhone ve Android), masaüstünde de oynanır.
- Ana tema müziği (Ayarlar'dan açılıp kapanır).
- İlk açılışta İngilizce; 11 dil: Türkçe, English, Deutsch, Español, Français, Italiano, Português, Русский, 中文, हिन्दी, العربية (sağdan sola).
- İki oyun tarzı: **Yüzeysel** (hızlı) ve **Detaylı** (bütün sistemler açık, yavaş ve derin).

---

## Oyunu açmak

| Nerede | Nasıl |
|---|---|
| Bilgisayarda | Proje klasöründeki `index.html` dosyasına çift tıkla. |
| Telefonda (önerilen) | GitHub Pages bağlantısını Safari/Chrome'da aç, **Paylaş > Ana Ekrana Ekle**. Bir kez açıldıktan sonra internetsiz de çalışır. |
| Tek dosya | `npm run build` sonrası `dist/The_Management.html` dosyası her şeyi içerir; başkasına gönderebilirsin. |

> iPhone'da HTML dosyasına Dosyalar uygulamasından dokunmak oyunu çalıştırmaz; bir web adresinden açmak gerekir (aşağıdaki "GitHub Pages" adımları).

Kayıtlar tarayıcının yerel deposunda (localStorage) tutulur ve oyunu hangi adresten açtıysan o adrese bağlıdır.

---

## GitHub'a yükleme

### Yol A: Tarayıcıdan (komut satırı gerekmez)

1. github.com'da **New repository** ile yeni bir depo aç (ör. `the-management`). "Add a README" kutusunu işaretleme.
2. Depo sayfasında **uploading an existing file** bağlantısına tıkla.
3. Bu klasörün **içindeki** her şeyi (gizli `.github` klasörü dahil) sürükleyip bırak, **Commit changes** de.
   - Mac Finder'da gizli dosyaları görmek için `Cmd + Shift + .`
   - `.github` klasörü yüklenmezse otomatik yayın çalışmaz; o zaman Yol B'yi kullan ya da klasörü ayrıca yükle.

### Yol B: Komut satırından

```bash
cd the-management
git init
git add .
git commit -m "The Management v4.3.0"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/the-management.git
git push -u origin main
```

### GitHub Pages ile yayınlama (telefondan oynamak için)

1. Depoda **Settings > Pages** sayfasını aç.
2. **Source** olarak **GitHub Actions** seç.
3. **Actions** sekmesinde "Derle ve yayınla" iş akışının bitmesini bekle (1-2 dk).
4. Oyunun adresi: `https://KULLANICI_ADIN.github.io/the-management/`
5. Bu adresi iPhone'da Safari ile aç, **Paylaş > Ana Ekrana Ekle**.

Her `main` gönderiminde oyun otomatik olarak yeniden derlenir ve yayınlanır.

---

## Birlikte çalışma

```bash
git checkout -b ozellik/liman-dengesi     # her iş için ayrı dal
# ... değişiklikler ...
npm run build                             # index.html ve dist/ güncellenir
npm run check                             # motor testi
git add . && git commit -m "Liman gelirlerini dengele"
git push -u origin ozellik/liman-dengesi  # GitHub'da Pull Request aç
```

Pull Request açıldığında GitHub otomatik olarak derleme ve motor testini çalıştırır. Kurallar için [CONTRIBUTING.md](CONTRIBUTING.md) dosyasına bak.

---

## Geliştirme

Gerekenler: yalnızca [Node.js](https://nodejs.org) 18+ (oyunun kendisinin hiçbir bağımlılığı yok).

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Yerel sunucu: http://localhost:5173 (aynı Wi-Fi'deki telefondan da açılır, adres ekranda yazar) |
| `npm run build` | `index.html`'i günceller, `dist/` altında tek dosyalık oyunu üretir |
| `npm run check` | `index.html` güncel mi + motor duman testi |
| `npm run smoke` | Motor duman testi (24 ay, 4 senaryo) |
| `npm run sim -- 120 8 active` | Denge simülasyonu: 120 ay, senaryo başına 8 oyun, `active` ya da `passive` oyuncu |
| `npm run app` | Oyunu derler ve iOS / Android projelerine kopyalar (`npm run ios`, `npm run android` ayrıca Xcode'u ya da Android Studio'yu açar) |
| `npm run roi -- real` | Yatırım getirisi denetimi: her yatırımın ülke ülke geri ödeme süresi |

Kaynak dosyaları değiştirdikten sonra tarayıcıyı yenilemek yeterlidir; derleme yalnızca tek dosyalık sürüm ve yayın için gerekir.

### Klasör yapısı

```
index.html              geliştirme sayfası: CSS ve JS dosyalarını sırayla yükler (file:// ile de çalışır)
src/
  manifest.json         yükleme sırası (yeni dosya eklerken buraya ekle, sonra npm run build)
  body.html             oyunun HTML iskeleti
  styles/               tema değişkenleri (theme.css: açık tema + gece modu), bileşen stilleri, v44.css (güncel görünüm)
  data/                 harita, ülke verileri (2026), kıyı uzunlukları, görseller, vektör bayraklar (flags.js)
  i18n/                 dil sistemi; TR + EN ana metinler, lang/ altında üretilmiş 9 dil
  engine/               oyun motoru: DOM kullanmaz, Node'da da çalışır
  ui/                   arayüz: sekmeler, kartlar, menüler, öğretici; icons.js emojileri çizgi ikonlara çevirir
  main.js               başlatma
public/                 PWA dosyaları (manifest, ikonlar, servis çalışanı)
tools/
  build.mjs             derleme
  serve.mjs             geliştirme sunucusu
  sim/                  Node simülasyon aracı (motoru tarayıcısız çalıştırır)
  map/                  harita veri betikleri (bölge birleştirme, kıyı uzunluğu)
  i18n/                 çeviri kaynakları (<dil>/*.txt), doğrulama ve üretim betikleri
docs/ARCHITECTURE.md    mimari, veri modeli, tur akışı, denge ayarları
docs/I18N.md            çeviri iş akışı, yeni dil ekleme
docs/DENGE-ANALIZI.md   v4.5 denge hedefleri, 12 mod × 100 bot oyunuyla ölçüm ve sonuçlar
```

Kod klasik `<script>` dosyalarıdır (ES modülü değil); bu sayede oyun derlemeden `file://` ile de açılır. Ayrıntılar: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Tema, ikonlar ve bayraklar

İki tema var: varsayılan açık tema ve Ayarlar > Gece modu. Bütün renkler `src/styles/theme.css` içindeki CSS değişkenlerindedir; yeni bir bileşen yazarken sabit renk yerine bu değişkenleri kullan. Arayüz metinlerindeki emojiler `src/ui/icons.js` tarafından çizgi ikonlara çevrilir; yeni bir emoji kullanırsan `E2I` eşlemesine bir ikon ekle (eşlenmeyen emoji görünmez). Bayraklar `flagSVG(iso, boy)` ile çizilir.

### Logo ve ikonlar

Resmî logo: `src/assets/logo/the-management-logo.png` (dünya haritası üzerinde "THE / Management / RULE THE WORLD").
Uygulama ikonları bu logonun ortadan kare kesiminden üretildi: `public/icons/icon-1024.png` (App Store, şeffaflık yok), `icon-512`, `icon-192`, `icon-180` (iPhone ana ekranı).
Eski logo taslakları `src/assets/logo/taslaklar/` altında; `tools/logo/logo.html` taslak üretme atölyesidir.

### Müzik

MP3 dosyalarını `public/music/` klasörüne koy ve `src/data/music.js` listesine `{id,src}` olarak ekle; adı `mus_<id>` metniyle (tüm dillerde) gösterilir:

```js
const MUSIC=[{id:'soft',src:'public/music/soft.mp3'}, ...];
```

Ayarlar > Müzik'te oyuncu tek bir şarkı (döngüde) ya da Mix seçer; Mix'te işaretlenen şarkılar rastgele sırayla, aynı şarkı arka arkaya gelmeden çalar. Tek dosyalık `The_Management.html` müzikleri gömülü taşır; web sürümü `public/music/` klasöründen okur. Parçalar -20 LUFS, 96 kbps olarak hazırlandı (ffmpeg acompressor + iki geçişli loudnorm).

---

## Sürüm

v4.7.0. Değişiklikler: [CHANGELOG.md](CHANGELOG.md)

Lisans henüz belirlenmedi.
