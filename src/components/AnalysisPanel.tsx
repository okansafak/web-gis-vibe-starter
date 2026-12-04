// Ders 4 · Adım 3: buffer analizi. Analiz ayrı GeoJSON kaynaklarında durur; gerçek veriye hiçbir şey yazılmaz.
import { useEffect, useRef, useState } from 'react';
import type { Map, GeoJSONSource, MapMouseEvent } from 'maplibre-gl';
import type { FeatureCollection, Point } from 'geojson';
import { makeBuffer } from '../analysis/buffer';
import { pointsWithin } from '../analysis/pointsWithin';
import { loadEvents, type EventProps } from '../analysis/loadEvents';

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] };

function ensureLayers(map: Map) {
  if (map.getSource('analysis-buffer')) return;
  map.addSource('analysis-buffer', { type: 'geojson', data: EMPTY });
  map.addSource('analysis-hits', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'analysis-buffer-fill', type: 'fill', source: 'analysis-buffer', paint: { 'fill-color': '#F59E0B', 'fill-opacity': 0.2 } });
  map.addLayer({ id: 'analysis-buffer-line', type: 'line', source: 'analysis-buffer', paint: { 'line-color': '#B45309', 'line-width': 2 } });
  map.addLayer({
    id: 'analysis-hits', type: 'circle', source: 'analysis-hits',
    paint: { 'circle-radius': 7, 'circle-color': '#E2464B', 'circle-stroke-color': '#FFFFFF', 'circle-stroke-width': 2 },
  });
}

type Props = { map: Map | null };

export default function AnalysisPanel({ map }: Props) {
  const [meters, setMeters] = useState(500);
  const [picking, setPicking] = useState(false);
  const [center, setCenter] = useState<[number, number] | null>(null);
  const [turfCount, setTurfCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const events = useRef<FeatureCollection<Point, EventProps> | null>(null);

  useEffect(() => { if (map) ensureLayers(map); }, [map]);

  // "Analiz" sonrası haritadaki bir sonraki tıklama merkez olur.
  useEffect(() => {
    if (!map || !picking) return;
    map.getCanvas().style.cursor = 'crosshair';
    const onClick = (e: MapMouseEvent) => { setCenter([e.lngLat.lng, e.lngLat.lat]); setPicking(false); };
    map.once('click', onClick);
    return () => { map.off('click', onClick); map.getCanvas().style.cursor = ''; };
  }, [map, picking]);

  // Merkez ya da mesafe değişince analiz yeniden hesaplanır.
  useEffect(() => {
    if (!map || !center || !(meters > 0)) return;
    let cancelled = false;
    (async () => {
      try {
        events.current ??= await loadEvents();
        if (cancelled) return;
        const area = makeBuffer(center, meters);
        const hits = pointsWithin(events.current, area);
        (map.getSource('analysis-buffer') as GeoJSONSource).setData(area);
        (map.getSource('analysis-hits') as GeoJSONSource).setData(hits);
        setTurfCount(hits.features.length);
        setError(null);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
    return () => { cancelled = true; };
  }, [map, center, meters]);

  const clear = () => {
    if (!map) return;
    (map.getSource('analysis-buffer') as GeoJSONSource).setData(EMPTY);
    (map.getSource('analysis-hits') as GeoJSONSource).setData(EMPTY);
    setCenter(null);
    setTurfCount(null);
    setPicking(false);
  };

  return (
    <aside className="pointer-events-auto w-72 rounded-lg bg-white/95 p-4 shadow-md">
      <h2 className="mb-2 text-sm font-semibold text-gray-800">Buffer analizi</h2>
      <label className="mb-2 flex items-center justify-between gap-2 text-xs text-gray-600">
        Mesafe (metre)
        <input
          type="number" min={1} step={100} value={meters}
          onChange={(e) => setMeters(Number(e.target.value))}
          className="w-24 rounded border border-gray-300 px-1 py-0.5 text-right"
        />
      </label>
      <div className="flex gap-2">
        <button
          onClick={() => setPicking(true)} disabled={!map || picking}
          className="flex-1 rounded bg-amber-500 px-2 py-1 text-xs font-medium text-white hover:bg-amber-600 disabled:opacity-50"
        >
          {picking ? 'Haritada bir nokta seçin…' : 'Analiz'}
        </button>
        <button onClick={clear} disabled={!center && !picking} className="rounded border border-gray-300 px-2 py-1 text-xs hover:bg-gray-50 disabled:opacity-40">
          Temizle
        </button>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      {center && turfCount !== null && (
        <p className="mt-2 text-sm text-gray-800">
          {meters.toLocaleString('tr-TR')} m içinde <strong>{turfCount}</strong> deprem <span className="text-xs text-gray-500">(Turf, tüm büyüklükler)</span>
        </p>
      )}
    </aside>
  );
}
