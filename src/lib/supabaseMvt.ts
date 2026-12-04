// Ders 2 · Supabase MVT fonksiyonlarını MapLibre'ye bağlayan özel protokol
// Kullanım: tiles: ['supabase-mvt://locations_mvt/{z}/{x}/{y}']
// Not: PostgREST bytea'yı JSON'da hex metni olarak döndürür; Accept: application/json + hex çözümü kullanılır.
// MapLibre 6'da varsayılan (default) dışa aktarım yok; ad alanı importu 5 ve 6'da çalışır.
import * as maplibregl from 'maplibre-gl';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

/**
 * PostgREST'in bytea için döndürdüğü "\\x1a2b..." metnini ArrayBuffer'a çevirir.
 * Veri olmayan karelerde yanıt boş ("\\x") ya da null olabilir: boş karo döner, hata değil.
 */
function hexToArrayBuffer(hex: string | null): ArrayBuffer {
  if (!hex) return new ArrayBuffer(0);
  const clean = hex.startsWith('\\x') ? hex.slice(2) : hex;
  if (clean.length === 0) return new ArrayBuffer(0);
  if (clean.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(clean)) {
    throw new Error('MVT yanıtı geçerli hex değil');
  }
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes.buffer;
}

/**
 * @param getAccessToken Giriş yapmış kullanıcının JWT'sini döndürür (Ders 7).
 *                       Yoksa istek anonim gider ve RLS'in anon kuralları geçerli olur.
 */
export function registerSupabaseMvt(getAccessToken?: () => string | undefined) {
  maplibregl.addProtocol('supabase-mvt', async (params, abortController) => {
    const m = params.url.match(/^supabase-mvt:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/);
    if (!m) throw new Error(`Geçersiz MVT adresi: ${params.url}`);
    const [, fn, z, x, y] = m;

    const headers: Record<string, string> = {
      apikey: ANON_KEY,
      // ÖNEMLİ: PostgREST, bytea döndüren RPC'de application/octet-stream istemez (406 / PGRST107).
      // Varsayılan JSON yanıtı "\\x1a2b..." biçiminde hex metnidir; aşağıda ikiliye çeviriyoruz.
      Accept: 'application/json',
    };
    const token = getAccessToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}?z=${z}&x=${x}&y=${y}`, {
      headers,
      signal: abortController.signal,
    });
    if (!res.ok) throw new Error(`MVT isteği başarısız: ${res.status}`);
    return { data: hexToArrayBuffer(await res.json()) };
  });
}

// Kategori renkleri: haritada ve katman panelinde aynı tablo kullanılır.
export const CATEGORY_COLORS: Record<string, string> = {
  park: '#1EBE0A',
  koru: '#157A07',
  bahçe: '#7CB342',
  'oyun alanı': '#29B6F6',
};
export const OTHER_COLOR = '#F29100';

// Kaynak ve katman örneği
export const locationsSource: maplibregl.VectorSourceSpecification = {
  type: 'vector',
  tiles: ['supabase-mvt://locations_mvt/{z}/{x}/{y}'],
  promoteId: 'id', // uuid ile feature-state için
  minzoom: 0,
  maxzoom: 16,
};

export const locationsLayer: maplibregl.CircleLayerSpecification = {
  id: 'locations',
  type: 'circle',
  source: 'locations',
  'source-layer': 'locations', // ST_AsMVT(..., 'locations') ile aynı olmalı
  paint: {
    'circle-radius': ['case', ['boolean', ['feature-state', 'hover'], false], 9, 6],
    'circle-color': [
      'match', ['get', 'category'],
      ...Object.entries(CATEGORY_COLORS).flat(),
      OTHER_COLOR,
    ] as unknown as maplibregl.ExpressionSpecification,
    // Seçili nesne (Ders 3 · Adım 3): turuncu, kalın kenar
    'circle-stroke-color': ['case', ['boolean', ['feature-state', 'selected'], false], '#F59E0B', '#FFFCFA'],
    'circle-stroke-width': ['case', ['boolean', ['feature-state', 'selected'], false], 3.5, 1.5],
  },
};

// Ders 5 · Depremler: t (UTC milisaniye) ile tarih filtresi, magnitude (float8) ile boyut ve ağırlık
export const eventsSource: maplibregl.VectorSourceSpecification = {
  type: 'vector',
  tiles: ['supabase-mvt://events_mvt/{z}/{x}/{y}'],
  promoteId: 'id',
  minzoom: 0,
  maxzoom: 14,
};

export const eventsLayer: maplibregl.CircleLayerSpecification = {
  id: 'events',
  type: 'circle',
  source: 'events',
  'source-layer': 'events',
  paint: {
    // Büyüklük arttıkça daire büyür (M 2,5 → 3 px, M 6,5 → 18 px)
    'circle-radius': ['interpolate', ['linear'], ['to-number', ['get', 'magnitude']], 2.5, 3, 6.5, 18],
    'circle-color': '#E2464B',
    'circle-opacity': 0.7,
    'circle-stroke-color': '#7F1D1D',
    'circle-stroke-width': 0.5,
  },
};

// Ders 5 · Adım 4: ısı haritası, büyüklüğe göre ağırlıklı (MVT'de sayı tuzağına karşı to-number)
export const eventsHeatLayer: maplibregl.HeatmapLayerSpecification = {
  id: 'events-heat',
  type: 'heatmap',
  source: 'events',
  'source-layer': 'events',
  layout: { visibility: 'none' },
  paint: {
    'heatmap-weight': ['interpolate', ['linear'], ['to-number', ['get', 'magnitude']], 2.5, 0.1, 6.5, 1],
    'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 5, 0.6, 12, 2],
    'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 5, 12, 12, 30],
    'heatmap-opacity': 0.8,
    'heatmap-color': [
      'interpolate', ['linear'], ['heatmap-density'],
      0, 'rgba(255,255,178,0)', 0.2, '#FED976', 0.4, '#FEB24C', 0.6, '#FD8D3C', 0.8, '#F03B20', 1, '#BD0026',
    ],
  },
};

// Ders 6 · Adım 2: Moda binaları (Overture, public/data/moda_buildings.geojson)
// Yükseklik yoksa kat × 3 m, o da yoksa 6 m varsayılır (veri setinde height çoğunlukla dolu; bkz. data/README.md).
const BUILDING_HEIGHT: maplibregl.ExpressionSpecification =
  ['coalesce', ['get', 'height'], ['*', ['get', 'num_floors'], 3], 6];

export const buildingsSource: maplibregl.GeoJSONSourceSpecification = {
  type: 'geojson',
  data: '/data/moda_buildings.geojson',
  attribution: 'Binalar: <a href="https://overturemaps.org" target="_blank" rel="noopener">Overture Maps</a>',
};

export const buildingsLayer: maplibregl.FillExtrusionLayerSpecification = {
  id: 'buildings-3d',
  type: 'fill-extrusion',
  source: 'buildings',
  minzoom: 15, // yalnızca yakın zoomda
  paint: {
    'fill-extrusion-height': BUILDING_HEIGHT,
    'fill-extrusion-base': 0,
    // Yükseldikçe koyulaşır: 6 m açık, 30 m+ koyu
    'fill-extrusion-color': ['interpolate', ['linear'], BUILDING_HEIGHT, 6, '#FDE7C8', 15, '#F2A65A', 30, '#B5462F'],
    'fill-extrusion-opacity': 0.85,
  },
};
