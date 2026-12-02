# Geliştirme kuralları

Bu proje dışarıdan katkı kabul etmez. Pull request ve issue açılması kapalıdır; hata ve öneriler oyun içindeki **Hata bildir / öneri** penceresinden iletilir. Aşağıdaki kurallar proje üzerinde çalışanlar içindir.

## İlkeler

- **Mobil öncelikli.** Her ekran önce 390 px genişlikte düşünülür. Dokunma hedefleri en az 38-44 px.
- **Çalışma zamanında bağımlılık yok.** Oyun tek HTML dosyasına derlenir ve çevrimdışı çalışır; harici kütüphane, yazı tipi ya da ağ isteği eklenmez.
- **Klasik script.** `import/export` kullanılmaz; dosyalar `src/manifest.json` sırasıyla yüklenir ve global kapsamı paylaşır.
- **Motor ve arayüz ayrı.** `src/engine/` DOM'a dokunmaz; simülasyon aracı onu Node'da çalıştırır. Ekran kodu `src/ui/` altındadır.
- **Her metin 11 dilde.** Kullanıcıya görünen her yazı `t('anahtar')` ile gelir ve bütün dillerde karşılığı bulunur (`docs/I18N.md`).
- **Kayıt uyumluluğu.** Oyun durumu (`S`) değişirse eski kayıtlar için `src/engine/migrate.js` içine taşıma eklenir.
- **Denge.** Yeni bir gelir kaynağı bir maliyet, bakım ya da riskle dengelenir; değişiklikten önce ve sonra simülasyonla karşılaştırılır (`docs/DENGE-ANALIZI.md`).

## Akış

1. Değişikliği yap; yeni dosya eklediysen `src/manifest.json` içinde doğru sıraya koy.
2. `npm run build` ve `npm run check`.
3. Mobil görünümü kontrol et (`npm run dev` ile telefondan ya da tarayıcının mobil görünümünde).
4. Kısa, Türkçe bir commit mesajı yaz ve `main` dalına gönder. Yayın otomatik yapılır.

## Kod biçimi

- 2 boşluk girinti, UTF-8, LF satır sonu (`.editorconfig`).
- Yorumlar kısa, küçük harfle ve Türkçe; yalnızca kodun kendisinden anlaşılmayan bir nedeni açıklar.
- Denge sabitleri ilgili dosyanın başında tutulur (`DIFFS`, `FAC`, `UNIT`, `PROJ`, `BAL`).
