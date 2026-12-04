// Ders 7 · Kayıt eklenince ya da değişince yeşil alan karolarını yeniden ister (MVT önbelleğini tazeler).
import type { Map, VectorTileSource } from 'maplibre-gl';
import { locationsSource } from './supabaseMvt';

export function refreshLocationTiles(map: Map | null) {
  const src = map?.getSource('locations') as VectorTileSource | undefined;
  src?.setTiles(locationsSource.tiles!);
}
