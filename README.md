# Uzman Oto Lastik · web sitesi

Konya Yunak'taki **Uzman Oto Lastik** için tek sayfalık, mobil öncelikli tanıtım sitesi.
Saf HTML, CSS ve JavaScript; derleme adımı yok, GitHub Pages'te doğrudan yayınlanır.

## İçerik

- **Hizmetler:** lastik tamiri, değişimi, satışı, araç bakımı, 7/24 açık
- **Araç seçici:** tır, kamyon/otobüs, traktör, hafif ticari, otomobil; her biri için yaygın ebatlar
- **Ebat okuyucu:** `315/80 R22.5 156/150L`, `18.4-38` gibi yazıları çözer (genişlik, yanak, jant, dış çap, taşıma kapasitesi, hız sınırı), çizim gösterir ve WhatsApp'tan fiyat sorusu hazırlar
- **Konum:** adres, tıkla-ara, yol tarifi, tıklayınca yüklenen harita (ziyaretçi tıklamadan Google'a istek gitmez), "Konumumu gönder" düğmesi
- **SSS**, yerel işletme yapısal verisi (schema.org `TireShop`), paylaşım görseli, PWA bildirimi, 404 sayfası
- Mobilde altta sabit **Ara / WhatsApp / Yol tarifi** çubuğu

## İşletme bilgileri

Google Haritalar kaydından alındı (11 Aralık 2026):

| Bilgi | Değer |
| --- | --- |
| Adres | Fatih Mah., Halil İbrahim Cd. 124/1, 42530 Yunak/Konya |
| Telefon | 0543 211 11 43 |
| Saatler | Her gün 24 saat |
| Konum | 38.8078261, 31.7412683 |

Bir bilgi değişirse `index.html` içinde aratıp değiştirin (telefon `905432111143` biçiminde WhatsApp bağlantılarında da geçer). Yapısal veri `<script type="application/ld+json">` bloğundadır.

## Yayın

1. Depo **Settings → Pages → Build and deployment → Source: GitHub Actions** seçilir.
2. `main` dalına her gönderimde `.github/workflows/pages.yml` siteyi yayınlar.
3. Adres: `https://daghandigital.github.io/uzmanotolastik/`

> Özel (private) depoda GitHub Pages, kuruluşun ücretli planda (GitHub Team/Enterprise) olmasını gerektirir.

### Alan adı bağlamak

1. Kök dizine tek satırlık `CNAME` dosyası ekleyin (ör. `uzmanotolastik.com`).
2. Alan adı sağlayıcısında `www` için `CNAME → daghandigital.github.io`, kök alan için GitHub'ın A kayıtlarını girin.
3. `index.html`, `robots.txt` ve `sitemap.xml` içindeki `https://daghandigital.github.io/uzmanotolastik/` adreslerini yeni alan adıyla değiştirin; `404.html` içindeki `/uzmanotolastik/` yollarını `/` yapın.

## Fotoğraf eklemek

Gerçek atölye fotoğrafları `assets/img/` klasörüne eklenip sayfaya bir galeri bölümü olarak konabilir. Fotoğrafları 1600 px genişliğe küçültüp WebP olarak eklemek sayfanın hızını korur.

## Geliştirme

- Yerelde açmak: `python3 -m http.server` ve tarayıcıda `http://localhost:8000`
- Ekran görüntüleri ve konsol kontrolü her gönderimde `.github/workflows/preview.yml` ile alınır (Actions → çalıştırma → `onizleme` eki).
- Paylaşım görseli ve ikonlar: `tools/make-images.cjs`

## Lisanslar

Archivo ve Inter yazı tipleri SIL Open Font License 1.1 ile dağıtılır (`assets/fonts/LICENSE-*.txt`).
