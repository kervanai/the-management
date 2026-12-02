# The Management: Rule the World

Dünya haritası üzerinde bir ülkeyi yönettiğin, çevrimdışı çalışan 2 boyutlu mobil strateji oyunu. Her tur bir ay: vergiyi, bütçeyi, halkın memnuniyetini, ekonomiyi, limanları, orduyu ve diplomasiyi sen yönetirsin.

**Oyna:** https://melihdurmazoglu.github.io/the-management/

- İnternet, hesap ya da sunucu gerektirmez; ilk açılıştan sonra çevrimdışı çalışır.
- iPhone ve Android için tasarlandı (Capacitor), tarayıcıda ve masaüstünde de oynanır.
- 11 dil: Türkçe, English, Deutsch, Español, Français, Italiano, Português, Русский, 中文, हिन्दी, العربية.
- İki oyun tarzı: **Fetih** (savaş ve diplomasi odaklı) ve **Detaylı** (ekonomi, enerji, gıda ve projeler dahil bütün sistemler).
- İki mod: **Dengeli** (her ülke eşit zorlukta) ve **Gerçekçi** (2026 verileriyle).

## Geliştirme

Gereken tek şey [Node.js](https://nodejs.org) 18 veya üstü. Oyunun çalışma zamanında hiçbir harici bağımlılığı yoktur; npm paketleri yalnızca mobil uygulama paketleri içindir.

```bash
npm install          # yalnızca mobil derleme için gerekli
npm run dev          # http://localhost:5173 (aynı ağdaki telefondan da açılır)
npm run build        # index.html'i günceller, dist/ altında yayın ve tek dosyalık sürümü üretir
npm run check        # index.html güncel mi + motor duman testi
```

| Komut | Açıklama |
|---|---|
| `npm run smoke` | Motor duman testi (24 ay, 4 senaryo) |
| `npm run sim -- 120 8 active` | Denge simülasyonu: 120 ay, senaryo başına 8 oyun |
| `npm run roi -- real` | Yatırımların ülke ülke geri ödeme süresi |
| `npm run app` | Derler ve iOS / Android projelerine kopyalar |
| `npm run ios`, `npm run android` | Ayrıca Xcode'u ya da Android Studio'yu açar |

Kaynak dosyaları değiştirdikten sonra tarayıcıyı yenilemek yeterlidir. `index.html` derlemeden de çalışır; derleme yayın, tek dosyalık sürüm ve mobil paket için gerekir.

## Klasör yapısı

```
src/
  manifest.json   yükleme sırası (yeni dosya buraya eklenir)
  body.html       HTML iskeleti
  data/           harita, 2026 ülke verileri, bayraklar, müzik listesi
  i18n/           dil sistemi ve 11 dilin metinleri
  engine/         oyun motoru (DOM kullanmaz, Node'da da çalışır)
  ui/             arayüz: sekmeler, kartlar, menüler, öğretici
  styles/         tema değişkenleri ve bileşen stilleri
public/           PWA dosyaları, ikonlar, müzikler, gizlilik politikası
tools/            derleme, geliştirme sunucusu, simülasyon, harita ve çeviri betikleri
android/, ios/    Capacitor yerel projeleri
supabase/         isteğe bağlı istatistik ve geri bildirim veritabanı şeması
docs/             mimari, çeviri iş akışı, denge analizi
```

Kod, `src/manifest.json` sırasıyla yüklenen klasik `<script>` dosyalarından oluşur (ES modülü değil); böylece oyun `file://` ile de açılır. Ayrıntılar:

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): mimari, veri modeli, tur akışı, denge ayarları
- [docs/I18N.md](docs/I18N.md): çeviri iş akışı ve yeni dil ekleme
- [docs/DENGE-ANALIZI.md](docs/DENGE-ANALIZI.md): 12 mod × 100 bot oyunuyla denge ölçümleri

## Yayın

`main` dalına yapılan her gönderimde GitHub Actions oyunu derler, motor testini çalıştırır ve GitHub Pages'e yayınlar. Mobil sürüm `npm run app` ile hazırlanır ve Xcode / Android Studio'dan mağazalara gönderilir.

## Sürüm

Güncel sürüm `package.json` içindedir. Değişiklikler: [CHANGELOG.md](CHANGELOG.md).

## Lisans

Bu depo herkese açıktır ancak açık kaynak değildir. Kod, görseller, metinler ve oyun tasarımı üzerindeki bütün haklar saklıdır; ayrıntılar [LICENSE](LICENSE) dosyasında. Üçüncü taraf içerikler [THIRD_PARTY.md](THIRD_PARTY.md) dosyasında listelenmiştir.
