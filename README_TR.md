# ROTA — Arctic Study Space

Kişisel çalışma alanının baştan tasarlanmış, GitHub Pages ile yayınlanmaya hazır sürümü. Tek dosyalı `index.html` olarak çalışır; kurulum için paket yöneticisi veya harici kütüphane gerekmez.

## GitHub Pages'e yükleme

1. Önce eski sitendeki **Ayarlar & Yedekleme → Yedek indir** bölümünden bir JSON yedeği almanı öneririm.
2. GitHub'daki mevcut site deponu aç.
3. Bu paketteki `index.html` dosyasını, GitHub Pages'in yayın yaptığı klasördeki eski `index.html` dosyasının yerine koy. ZIP dosyasını değil, ZIP'in içindeki dosyaları yükle.
4. Pages kaynağın depo kökü ise dosya depo kökünde; kaynağın `/docs` ise `index.html` `/docs` klasöründe olmalı.
5. GitHub Pages yayını tamamlandığında siteni yenile. Eski ROTA kayıtları aynı tarayıcı profili ve aynı site kaynağında bulunuyorsa yeni sürüm ilk açılışta `rota-winter-v1` anahtarından kayıtları otomatik aktarmayı dener.
6. Aktarımın gerçekleştiğini kontrol ettikten sonra yeni sürümde tekrar JSON yedeği indir.

## Özellikler

- Derin siyah / lacivert, buz mavisi vurgular, hafif kar animasyonu ve azaltılmış hareket tercihine saygı.
- Masaüstü sol menüsü ve mobil alt gezinme; tutarlı kart, boşluk ve tipografi sistemi.
- Günlük ders programı, blok hedefleri ve tamamlanma takibi.
- Pomodoro odak sayacı; yenileme sonrası çalışan sayacın kaldığı yerden sürmesi.
- Soru oturumları, yanlış / tekrar defteri ve günlük notlar.
- Son 7 günlük odak grafiği, ders bazında soru dağılımı ve çalışma serisi.
- ChatGPT için konu anlatımı, quiz, yanlış analizi, özet ve çalışma planı istemi hazırlayıcı.
- JSON dışa aktarma / geri yükleme ve veri sıfırlama.
- Eski `rota-winter-v1` kayıtlarından otomatik veri aktarımı.

## Veri ve gizlilik

Kayıtlar tarayıcının `localStorage` alanında tutulur. Sunucuya yüklenmez ve farklı cihazlar arasında otomatik senkronize olmaz. Tarayıcı/site verilerini temizlemeden veya cihaz değiştirmeden önce JSON yedeği indir.

AI çalışma asistanı bir istem hazırlayıcıdır; doğrudan ChatGPT API çağrısı yapmaz. Gerçek API bağlantısı için güvenli bir sunucu tarafı gerekir. API anahtarını herkese açık GitHub Pages JavaScript dosyasına ekleme.
