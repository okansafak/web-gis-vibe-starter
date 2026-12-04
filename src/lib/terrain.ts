// Ders 6 · Adım 1: 3D arazi ve gölgelendirme (AWS Terrain Tiles, Terrarium kodlaması)
import type { Map, RasterDEMSourceSpecification } from 'maplibre-gl';

const DEM: RasterDEMSourceSpecification = {
  type: 'raster-dem',
  tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
  encoding: 'terrarium',
  tileSize: 256,
  maxzoom: 15,
  attribution: 'Yükselti: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a> (Mapzen, AWS Open Data)',
};

/** Kaynakları ve gizli hillshade katmanını ekler. Arazi ve gölge için ayrı kaynak önerilir (karo önbelleği çakışmasın). */
export function addTerrainSources(map: Map) {
  if (map.getSource('terrain-dem')) return;
  map.addSource('terrain-dem', DEM);
  map.addSource('hillshade-dem', DEM);
  // Gölgelendirme etiketlerin altında kalsın: ilk sembol katmanından önce eklenir
  const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
  map.addLayer(
    { id: 'hillshade', type: 'hillshade', source: 'hillshade-dem', layout: { visibility: 'none' }, paint: { 'hillshade-exaggeration': 0.4 } },
    firstSymbol,
  );
}

export function setTerrainEnabled(map: Map, on: boolean) {
  map.setTerrain(on ? { source: 'terrain-dem', exaggeration: 1.5 } : null);
  map.setLayoutProperty('hillshade', 'visibility', on ? 'visible' : 'none');
  // Düz bakışta arazi fark edilmez: açılınca haritayı biraz eğ
  if (on && map.getPitch() < 30) map.easeTo({ pitch: 55, duration: 800 });
  if (!on) map.easeTo({ pitch: 0, duration: 800 });
}
