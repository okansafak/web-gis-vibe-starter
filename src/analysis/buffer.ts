// Ders 4 · Adım 3: metre cinsinden buffer. Birim verilmezse Turf kilometre varsayar: 500 m → 500 km olur!
import buffer from '@turf/buffer';
import { point } from '@turf/helpers';
import type { Feature, Polygon, MultiPolygon } from 'geojson';

export function makeBuffer(lngLat: [number, number], meters: number): Feature<Polygon | MultiPolygon> {
  const result = buffer(point(lngLat), meters, { units: 'meters', steps: 32 });
  if (!result) throw new Error('Buffer oluşturulamadı');
  return result;
}
