// Harita React'in dışında yaşar: useRef ile tutulur, useEffect'te bir kez oluşturulur, temizlikte kaldırılır.
import { useEffect, useRef } from 'react';
// MapLibre 6'da varsayılan (default) dışa aktarım yok; ad alanı importu 5 ve 6'da çalışır.
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const KADIKOY: [number, number] = [29.03, 40.99]; // boylam, enlem

export default function MapView() {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style: 'https://tiles.openfreemap.org/styles/liberty', // anahtarsız, OSM atıflı
      center: KADIKOY,
      zoom: 13,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    return () => {
      map.remove(); // temizlik: olmazsa geliştirmede iki harita oluşur
      mapRef.current = null;
    };
  }, []);

  // Dış kutu konumu verir; iç kutu haritanındır (maplibre-gl.css kaba position: relative yazar, absolute'u ezer).
  return (
    <div className="absolute inset-0">
      <div ref={container} className="h-full w-full" />
    </div>
  );
}
