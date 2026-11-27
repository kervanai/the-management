# Katkı kuralları

## Temel ilkeler

- **Mobil öncelikli.** Her yeni ekranı önce 390 px genişlikte (iPhone) düşün. Dokunma hedefleri en az ~38-44 px olsun; uzun listeleri bölümlere (segment) ayır.
- **Bağımlılık yok.** Oyun tek bir HTML dosyasına derlenir ve çevrimdışı çalışır. Çalışma zamanında harici kütüphane, yazı tipi ya da ağ isteği ekleme.
- **Klasik script.** `import/export` kullanma; dosyalar `src/manifest.json` sırasıyla yüklenir ve global kapsamı paylaşır. Böylece `index.html` derlemeden `file://` ile açılır.
- **Motor ve arayüz ayrı.** `src/engine/` altındaki kod DOM'a dokunmaz (simülasyon aracı onu Node'da çalıştırır). Ekran kodu `src/ui/` altına.
- **Her metin iki dilde.** Kullanıcıya görünen her yazı `t('anahtar')` ile gelir; anahtarı hem `STR.tr` hem `STR.en` içine ekle (`src/i18n/`).
- **Kayıt uyumluluğu.** Durum (`S`) yapısını değiştirirsen eski kayıtlar için `normalizeState()` / `src/engine/migrate.js` içine taşıma ekle.
- **Denge.** Yeni bir gelir kaynağı bir maliyet, bakım ya da riskle dengelenmeli. `npm run sim -- 120 8 active` ile önce/sonra karşılaştır ve sonuçları PR açıklamasına yaz.

## Akış

1. `main`'den yeni dal aç: `ozellik/...`, `duzeltme/...`, `denge/...`
2. Değişiklik yap; yeni dosya eklediysen `src/manifest.json` içine doğru sıraya ekle.
3. `npm run build` ve `npm run check`
4. Mobil görünümü kontrol et (tarayıcı geliştirici araçlarında iPhone görünümü ya da `npm run dev` ile telefondan).
5. Commit mesajı kısa ve Türkçe: "Liman gelirini kalite puanına bağla"
6. Pull Request aç; ne değişti, nasıl test edildi, denge etkisi.

## Kod biçimi

- 2 boşluk girinti, UTF-8, LF satır sonu (`.editorconfig`).
- Yorumlar Türkçe. Değişken/fonksiyon adları kısa İngilizce ya da mevcut adlandırmaya uygun.
- Denge sabitleri dosyanın başında, açıklamalı (`DIFFS`, `FAC`, `UNIT`, `PROJ` ...).
