> **Bu depo, OpenGIS Türkiye · Web GIS + AI Vibe Coding Atölyesi'nin başlangıç (starter) deposudur.**
> Fork'la, klonla ve el kitabındaki [Başlarken](https://github.com/okansafak/webgis-ai-vibe-atolye/blob/main/docs/katilimci/baslarken.md) adımlarını izle.
>
> | Ne | Nerede |
> |---|---|
> | Örnek veri (Kadıköy yeşil alanları, Marmara depremleri) | [`data/`](data/README.md) · Supabase'e yüklemek için `data/seed.sql` |
> | Moda binaları (Ders 6) | `public/data/moda_buildings.geojson` |
> | Story Map içeriği (Ders 6) | `public/story.json` |
> | Ortam değişkenleri | `.env.example` → `.env` olarak kopyala (`.env` GitHub'a gitmez) |
> | AI asistanı kuralları | `AGENTS.md` (OpenCode ve benzerleri otomatik okur) |
> | Hazır adımlar (B planı) | `lesson-N-step-K` ve `lesson-N-done` dalları: `git checkout lesson-2-step-3` |
>
> `main` dalında **uygulama kodu yoktur**: Ders 1'de AI ile birlikte üreteceksin. Bu kutuyu kendi projeni anlatmaya başladığında silebilirsin.

# Kadıköy Kent Platformu

> Bu uygulama şu soruyu cevaplıyor: **Kadıköy'deki yeşil alanlar nerede, olası bir depremde bu alanların çevresinde neler oluyor?**

**Canlı adres:** https://benim-web-gis.<hesap>.workers.dev *(Ders 8'de kendi adresinizle değiştirin)*
**Tema / takım:** Afet ve yeşil alan · örnek proje
**Atölye:** OpenGIS Türkiye · Web GIS + AI Vibe Coding Atölyesi

> Bu README, `lesson-8-done` dalındaki **örnek çözümün** doldurulmuş hâlidir. Kendi projenizde metni kendi hikâyelerinize göre yazın.

## Problem

Park ve bahçeler müdürlüğü vatandaş taleplerine ve aylık raporlara haritayla tablo arasında gidip gelerek cevap veriyor. Afet koordinasyonu ise deprem verisini ayrı bir katalogdan izliyor. Bu uygulama iki veriyi tek haritada, filtrelenebilir ve ölçülebilir hâle getirir.

## Kullanıcı hikâyeleri

| # | Hikâye | Ders |
|---|---|---|
| H1 | Bir park ve bahçeler çalışanı olarak yeşil alanları haritada görmek, aramak, süzmek ve Excel'e almak istiyorum, böylece taleplere hızlı cevap veririm. | 2–3 |
| H2 | Bir afet koordinasyon yöneticisi olarak depremleri birkaç sayı ve grafikte görmek, bir noktanın çevresindeki depremleri metre cinsinden saymak istiyorum, böylece kararları veriye dayandırırım. | 4 |
| H3 | Bir analist olarak depremlerin zaman içindeki dağılımını animasyonla ve ısı haritasıyla izlemek istiyorum, böylece yoğunlaşmaları fark ederim. | 5 |
| H4 | Bir iletişim sorumlusu olarak Kadıköy'ü 3D ve kaydırmalı bir hikâyeyle anlatmak istiyorum, böylece vatandaşa kısa bir sunum yapabilirim. | 6 |
| H5 | Bir mahalle gönüllüsü olarak hesabımla yeni yeşil alan eklemek ve yalnızca kendi kayıtlarımı düzenlemek istiyorum, böylece veri güvenle büyür. | 7 |

## Kabul kriterleri (örnek)

| Hikâye | # | Kriter | Durum |
|---|---|---|---|
| H1 | K4 | "ismail" ve "İSMAİL" araması aynı sonucu veriyor | ✅ |
| H1 | K8 | CSV Excel'de Türkçe karakterlerle doğru açılıyor | ✅ |
| H2 | K8 | Turf ve PostGIS buffer sonucu aynı (25 km: 24 = 24) | ✅ |
| H3 | K2 | Tarih filtresi değişince yeni karo isteği yok | ✅ |
| H4 | K5 | `/story` adresinde kaydırınca kamera ve katmanlar değişiyor | ✅ |
| H5 | K4 | B kullanıcısı A'nın kaydını silemiyor (etkilenen satır 0) | ✅ |

## Özellikler

- [x] Veritabanından gelen vektör katmanlar (MVT, `supabase-mvt://` protokolü)
- [x] Arama (Türkçe harf kuralı, 300 ms debounce), kategori filtresi, sayfalı öznitelik tablosu, CSV
- [x] KPI kartları, aylık grafik, Turf ve PostGIS buffer karşılaştırması
- [x] Tarih filtresi, Play/Pause, 7 günlük pencere, ağırlıklı ısı haritası
- [x] 3D arazi, Moda binaları, `/story` hikâye sayfası
- [x] E-posta ile giriş, sahiplik ve RLS

## Veri ve varsayımlar

| Veri | Kaynak | Lisans | İndirme tarihi |
|---|---|---|---|
| Yeşil alanlar (79) | OpenStreetMap (Overpass) | ODbL | 4 Aralık 2026 |
| Depremler (679, M ≥ 2,5) | EMSC FDSN | CC BY 4.0 | 4 Aralık 2026 |
| Moda binaları (3.108) | Overture Maps | ODbL / CDLA | 4 Aralık 2026 |
| Yükselti | AWS Terrain Tiles (Mapzen) | çeşitli açık lisanslar | canlı karolar |

Ayrıntı: [`data/README.md`](data/README.md).

**Varsayımlar:** Koordinatlar EPSG:4326, mesafeler metre (PostGIS'te `geography`). Tarihler veritabanında UTC, ekranda Türkiye saati (UTC+3). Yüksekliği bilinmeyen binalar kat × 3 m, o da yoksa 12 m kabul edildi.

**Veriyi nasıl doğruladım?** Moda Parkı ve Yoğurtçu Parkı haritada doğru yerde; 23 Nisan 2025 Silivri depremi (Mw 6,2) doğru günde ve konumda; grafik çubuklarının toplamı "Toplam deprem" kartıyla aynı.

**Bilinen sınırlar ve riskler:** OSM'de adı olmayan yeşil alanlar listede yok. Deprem verisi EMSC'nin kataloğudur; AFAD kataloğuyla büyüklükler küçük farklar gösterebilir. Bina yüksekliklerinin çoğu tahmindir.

## Kurulum

```bash
npm install
cp .env.example .env   # değerleri Supabase panelinden doldurun (yalnızca anon / publishable anahtar)
npm run dev
```

Veritabanı: `supabase/migrations/` altındaki dosyaları **tarih sırasıyla** Supabase SQL Editor'de çalıştırın (ya da `supabase db push`), sonra `data/seed.sql` ile örnek veriyi yükleyin.

Yayın (Ders 8): `npm run build` ve `npx wrangler deploy`. Cloudflare build değişkenleri yalnızca `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY`. Supabase **Auth → URL Configuration**'da canlı adresi Site URL ve Redirect URLs'e ekleyin.

## Sunum taslağı · 3 dakika

```text
0:00–0:20  Problem: Kadıköy'ün yeşil alanları nerede, depremler bu alanların çevresinde nasıl dağılıyor?
0:20–0:40  Hikâyeler: H1 park çalışanı · H2 afet yöneticisi · H5 mahalle gönüllüsü
0:40–1:50  Canlı demo, kriter kriter: arama ("İSMAİL") → tablo → CSV · KPI + grafik · 25 km buffer (Turf = PostGIS)
           · Play ile Nisan 2025 · /story · giriş yap, kayıt ekle
1:50–2:30  Güvenlik: iki hesapla av, kayıt değişmedi (RLS)
2:30–3:00  Karşılanmayan / sonraki adım: AFAD kataloğu, toplanma alanları katmanı
```

## Teknolojiler

React + Vite · MapLibre GL JS 5 · Supabase (PostGIS, Auth, RLS) · Turf.js · Chart.js · Tailwind CSS · Cloudflare Workers

## AI ile geliştirme

Kodun büyük kısmını AI kod asistanı yazdı; gereksinimleri yazmak ve sonucu denetlemek bizim işimizdi.

Kullanılan promptlar: [prompts.md](prompts.md) ve el kitabındaki ders sayfaları.

**AI ile çalışırken öğrenilen bir şey:** "Çalışıyor" demek yetmez; her adımda kabul kriterini ekranda kontrol etmek gerekiyor (ör. CSV'yi gerçekten Excel'de açmak).

**Karşılaşılan bir hata ve çözümü:** Yeni Supabase projelerinde tablolar API'ye kendiliğinden açılmıyor; `GRANT` olmadan istekler 42501 döndü. Migration'lara açık izin satırları eklendi.
