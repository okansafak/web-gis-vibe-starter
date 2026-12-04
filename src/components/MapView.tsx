// Harita React'in dışında yaşar: useRef ile tutulur, useEffect'te bir kez oluşturulur, temizlikte kaldırılır.
import { useEffect, useRef } from 'react';
// MapLibre 6'da varsayılan (default) dışa aktarım yok; ad alanı importu 5 ve 6'da çalışır.
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { registerSupabaseMvt, locationsSource, locationsLayer } from '../lib/supabaseMvt';

registerSupabaseMvt();

const KADIKOY: [number, number] = [29.03, 40.99]; // boylam, enlem

type Props = {
  /** Harita ve veritabanı katmanları yüklenince bir kez çağrılır; diğer bileşenler haritayı buradan alır. */
  onReady?: (map: maplibregl.Map) => void;
};

export default function MapView({ onReady }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style: 'https://tiles.openfreemap.org/styles/liberty', // anahtarsız, OSM atıflı
      center: KADIKOY,
      zoom: 13,
    });
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    map.on('load', () => {
      map.addSource('locations', locationsSource);
      map.addLayer(locationsLayer);
      onReadyRef.current?.(map);
    });

    return () => {
      map.remove(); // temizlik: olmazsa geliştirmede iki harita oluşur
    };
  }, []);

  // Dış kutu konumu verir; iç kutu haritanındır (maplibre-gl.css kaba position: relative yazar, absolute'u ezer).
  return (
    <div className="absolute inset-0">
      <div ref={container} className="h-full w-full" />
    </div>
  );
}
