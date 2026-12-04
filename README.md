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

# <Uygulamanın adı>

> <Tek cümle: Bu uygulama şu soruyu cevaplıyor…>

**Canlı adres:** https://<proje-adi>.<hesap>.workers.dev
**Tema / takım:** <tema> · <takım adı>
**Atölye:** OpenGIS Türkiye · Web GIS + AI Vibe Coding Atölyesi

![Ekran görüntüsü](docs/ekran.png)

## Problem

<Kim, hangi sorunu yaşıyor? Bu uygulama olmadan bugün nasıl çözülüyor? 2–3 cümle.>

## Kullanıcı hikâyeleri

| # | Hikâye | Issue |
|---|---|---|
| H1 | Bir <kullanıcı> olarak, <ne> istiyorum, böylece <neden>. | #… |
| H2 | | |
| H3 | | |

## Kabul kriterleri

| Hikâye | # | Kriter | Durum |
|---|---|---|---|
| H1 | K1 | <ekranda kontrol edilebilir bir cümle> | ✅ / ❌ |
| H1 | K2 | | |
| H2 | K1 | | |

## Özellikler

- [ ] Veritabanından gelen vektör katmanlar (MVT)
- [ ] Arama, filtre, öznitelik tablosu
- [ ] Dashboard ve buffer analizi
- [ ] Zaman animasyonu
- [ ] 3D ve Story Map
- [ ] Kullanıcı girişi ve RLS

## Veri ve varsayımlar

| Veri | Kaynak | Lisans | İndirme tarihi |
|---|---|---|---|
| | | | |

**Varsayımlar:** <koordinat sistemi, birimler, tarih aralığı, eksik ya da temizlenen kayıtlar…>

**Veriyi nasıl doğruladım?** <bildiğim bir yerin konumu, toplam sayı karşılaştırması…>

**Bilinen sınırlar ve riskler:** <…>

## Kurulum

```bash
npm install
cp .env.example .env   # değerleri Supabase panelinden doldurun
npm run dev
```

## Teknolojiler

React + Vite · MapLibre GL JS · Supabase (PostGIS, Auth, RLS) · Turf.js · Chart.js · Cloudflare

## AI ile geliştirme

Kodun büyük kısmını AI kod asistanı yazdı; gereksinimleri yazmak ve sonucu denetlemek benim işimdi.

Kullandığım promptlar ve sonuçları: [prompts.md](prompts.md)

**AI ile çalışırken öğrendiğim bir şey:** <…>

**Karşılaştığım bir hata ve çözümü:** <…>
