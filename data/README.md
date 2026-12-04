# Veri

Bütün veriler açık kaynaklardan, **4 Aralık 2026** tarihinde indirildi. Kişisel veri içermez.

| Dosya | İçerik | Kaynak | Lisans | Kayıt |
|---|---|---|---|---|
| `locations.geojson` | Kadıköy ilçe sınırı içindeki adlı yeşil alanlar (park, bahçe, oyun alanı, koru); alanın merkez noktası | [OpenStreetMap](https://www.openstreetmap.org) (Overpass API), sınır: OSM relation 1276548 | ODbL · "© OpenStreetMap katkıcıları" | 79 |
| `events.geojson` | Marmara depremleri, M ≥ 2,5, 4 Aralık 2021 – 4 Aralık 2026 (kutu: 40,0–41,3 K · 26,5–30,0 D) | [EMSC FDSN olay servisi](https://www.seismicportal.eu/fdsnws/event/1/) (AFAD ve KOERI verilerini de derler) | Kaynak gösterilerek serbest | 679 |
| `seed.sql` | Yukarıdaki iki dosyanın `INSERT` komutları (`locations`, `events`) | — | — | — |
| `../public/data/moda_buildings.geojson` | Moda çevresi bina tabanları (kutu: 29,020–29,040 D · 40,975–40,990 K) | [Overture Maps](https://overturemaps.org) `building` | ODbL (OSM kaynaklı) · atıf zorunlu | 3.108 |

## Hazırlık ve varsayımlar

- **Koordinatlar** EPSG:4326 (boylam, enlem); 6 ondalık basamak.
- **Yeşil alanlar:** OSM'deki `leisure=park|garden|playground` ve `landuse=forest` alanlarından adı olanlar alındı; kurum avlusu olan birkaç kayıt (kilise, belediye binası) çıkarıldı, aynı adlı ve yan yana kayıtlar birleştirildi. `description` alanı OSM kaydını gösterir.
- **Depremler:** Zaman damgası UTC (`event_date`). Büyüklük türleri karışıktır (çoğu `ml`, büyükler `mw`); `description` alanında yazar. Bilinen bir olay: 23 Nisan 2025, Silivri açıkları, Mw 6,2.
- **AFAD notu:** AFAD'ın açık deprem servisi yalnızca yakın tarihleri döndürdüğü için 5 yıllık seri EMSC'den alındı. Ders 5'teki K7 kontrolünde tarih ve konumu AFAD'ın [deprem sayfasıyla](https://deprem.afad.gov.tr/last-earthquakes) karşılaştırabilirsiniz; büyüklükler kurumdan kuruma birkaç onda bir fark edebilir.
- **Bina yükseklikleri:** Overture'da yüksekliği olan 6 bina ölçüm değerini, kat sayısı olan 468 bina `kat × 3 m` değerini, ikisi de olmayan 2.634 bina **12 m tahmin** değerini taşır (`height_source` alanı). Ders 6'daki K4 bu yüzden "düz bina yok" diye kontrol edilir.

## Yükleme

Tablolar Ders 2 · Adım 1'de oluşturulduktan sonra `seed.sql` AI'a MCP ile çalıştırılır (Ders 2 · Adım 2). Kontrol: `locations` 79, `events` 679 kayıt.
