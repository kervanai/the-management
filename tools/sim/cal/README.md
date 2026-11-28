# v4.5 denge kalibrasyonu

`config.js` içindeki `BAL` değerleri bu betiklerle bulundu (ayrıntı: `docs/DENGE-ANALIZI.md`). Betikler çalışma klasörü olarak `/tmp/cal` kullanır.

1. `node pools2.mjs`: Gerçekçi modda her oyun tarzı ve zorluk için kolay/orta/zor ülke havuzları (nüfusu 5 milyonun, zor sınıfta 2 milyonun üstündeki ülkeler).
2. `python3 mkjobs.py /tmp/cal/s2 8 30 25 -10 10 imm`: kayıt oyunları. `imm`: seçim, güven oylaması ve ayaklanma oyunu bitirmez; her ay oylamada kullanılan destek kaydedilir (`supM`). `u`: oyuncunun destek kaydırmasına eklenen rastgele puan.
3. `node tools/sim/batch.mjs /tmp/cal/s2-1.json /tmp/cal/s2-1.jsonl expert 96` (iki dosya iki çekirdekte).
4. `python3 fit3.py opt`: kayıtlardan, kaydırmanın desteğe geçiş oranı (ay ay regresyon) ile her hücre ve ülke sınıfı için 8. yıl hedefini veren kaydırmayı bulur; sandık sapması, güven oylaması, ayaklanma ve yıpranma değerlerini yıllık hayatta kalma eğrisine göre ayarlar. Çıktı: `/tmp/cal/bal3.json`.
5. `python3 mkfinal.py`: asıl ölçüm için 12 × 100 oyunluk iş listesi (Gerçekçi: 34 kolay, 33 orta, 33 zor ülke).
