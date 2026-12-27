# Studyflow — Kişisel Ders Programı

Bu proje tek dosyalık, mobil uyumlu bir ders çalışma panelidir. Harici bir sunucu veya kurulum gerektirmez.

## GitHub Pages'te yayınlama

1. `index.html` dosyasını GitHub deponun ana dizinine yükle.
2. Depoda **Settings → Pages** bölümünü aç.
3. **Build and deployment** altında `Deploy from a branch` seç.
4. Branch olarak `main`, klasör olarak `/(root)` seçip **Save**'e bas.
5. GitHub Pages adresin hazır olduğunda aynı adresten siteyi aç.

## İçerik ve özellikler

- AYT Matematik, TYT Matematik, Paragraf ve Edebiyat için verilen saatlere göre günlük program.
- 25/5 odak-mola düzeni; programdaki 15, 20 ve 30 dakikalık özel çalışma parçaları da korunur.
- Başlat / duraklat / sıfırla / sonraki parça kontrolleri olan sayaç.
- Her çalışma parçasını tamamlandı olarak işaretleme ve günlük ilerleme yüzdesi.
- Her ders bloğuna küçük hedef yazma, günlük ana hedef ve not defteri.
- Son 7 günün odak süresini gösteren grafik.
- Açık/koyu tema ve JSON yedek indirme.
- İlerleme, hedefler ve notlar tarayıcının `localStorage` alanında saklanır.

> Not: Veriler bu cihazdaki ve tarayıcıdaki yerel depolamada tutulur. Tarayıcı verilerini temizlersen kayıtlar silinebilir; düzenli olarak JSON yedeği indirebilirsin.
