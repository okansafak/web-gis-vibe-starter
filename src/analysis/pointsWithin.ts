// Ders 4 · Adım 3: buffer içindeki noktaları bulur.
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import type { Feature, FeatureCollection, Point, Polygon, MultiPolygon } from 'geojson';

export function pointsWithin<P>(points: FeatureCollection<Point, P>, area: Feature<Polygon | MultiPolygon>): FeatureCollection<Point, P> {
  return { type: 'FeatureCollection', features: points.features.filter((f) => booleanPointInPolygon(f.geometry.coordinates, area)) };
}
