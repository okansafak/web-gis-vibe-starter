// Ders 4 · Adım 3: analiz için depremlerin tamamı Supabase'den GeoJSON olarak alınır.
// Haritada yüklü karolardan saymak sonucu zoom'a bağlar; burada her zaman tüm veri sayılır.
import type { FeatureCollection, Point } from 'geojson';
import { supabase } from '../lib/supabase';

export type EventProps = { id: string; magnitude: number; event_date: string };

export async function loadEvents(): Promise<FeatureCollection<Point, EventProps>> {
  // Not: Supabase bir istekte en fazla 1000 satır döndürür (varsayılan). Atölye verisi 679 satır.
  const { data, error } = await supabase.from('events').select('id, magnitude, event_date, geom');
  if (error) throw new Error(error.message);
  return {
    type: 'FeatureCollection',
    features: (data ?? []).map((r) => ({
      type: 'Feature',
      properties: { id: r.id, magnitude: Number(r.magnitude), event_date: r.event_date },
      geometry: { type: 'Point', coordinates: (r.geom as Point).coordinates },
    })),
  };
}
