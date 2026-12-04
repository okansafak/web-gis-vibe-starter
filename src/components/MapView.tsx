import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { addTerrainSources } from '../lib/terrain';
import { getAccessToken } from '../lib/supabase';
import { registerSupabaseMvt, locationsSource, locationsLayer, eventsSource, eventsLayer, eventsHeatLayer, buildingsSource, buildingsLayer } from '../lib/supabaseMvt';

registerSupabaseMvt(getAccessToken);

const KADIKOY: [number, number] = [29.03, 40.99];

type Props = {
  onReady?: (map: maplibregl.Map) => void;
  onSelect?: (id: string | null) => void;
  selectedId?: string | null;
};

/** Popup içeriği DOM düğümüyle ve textContent ile yazılır: veriden gelen metin HTML olarak çalışmaz. */
function popupContent(name: string, category: string): HTMLElement {
  const box = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = name;
  const cat = document.createElement('div');
  cat.className = 'text-xs text-gray-500';
  cat.textContent = category;
  box.append(title, cat);
  return box;
}

export default function MapView({ onReady, onSelect, selectedId }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  // Prop'lar değişince harita yeniden kurulmasın diye son fonksiyonlar ref'te tutulur.
  const onReadyRef = useRef(onReady);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onReadyRef.current = onReady;
    onSelectRef.current = onSelect;
  });

  useEffect(() => {
    if (!container.current) return;
    const map = new maplibregl.Map({
      container: container.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: KADIKOY,
      zoom: 13,
      maxPitch: 75,
    });
    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    const popup = new maplibregl.Popup({ closeButton: true, offset: 10 });
    let hoveredId: string | number | undefined;

    const setHover = (id: string | number | undefined) => {
      if (hoveredId !== undefined) {
        map.setFeatureState({ source: 'locations', sourceLayer: 'locations', id: hoveredId }, { hover: false });
      }
      hoveredId = id;
      if (id !== undefined) {
        map.setFeatureState({ source: 'locations', sourceLayer: 'locations', id }, { hover: true });
      }
    };

    const onMove = (e: maplibregl.MapLayerMouseEvent) => {
      map.getCanvas().style.cursor = 'pointer';
      setHover(e.features?.[0]?.id);
    };
    const onLeave = () => {
      map.getCanvas().style.cursor = '';
      setHover(undefined);
    };
    const onClick = (e: maplibregl.MapLayerMouseEvent) => {
      const f = e.features?.[0];
      if (!f) return;
      const p = f.properties as { id: string; name: string; category?: string };
      const coords = (f.geometry as GeoJSON.Point).coordinates as [number, number];
      popup.setLngLat(coords).setDOMContent(popupContent(p.name, p.category ?? 'kategori yok')).addTo(map);
      onSelectRef.current?.(p.id);
    };

    map.on('load', () => {
      addTerrainSources(map); // Ders 6: 3D arazi kaynakları (başta kapalı)
      map.addSource('events', eventsSource);
      map.addLayer(eventsHeatLayer); // başta gizli; Zaman panelinden açılır
      map.addLayer(eventsLayer); // depremler yeşil alanların altında
      map.addSource('buildings', buildingsSource);
      map.addLayer(buildingsLayer); // Ders 6: zoom 15+ 3D binalar
      // Altlık stilin kendi gri 3D binaları bizimkilerle üst üste binmesin
      if (map.getLayer('building-3d')) map.setLayoutProperty('building-3d', 'visibility', 'none');
      map.addSource('locations', locationsSource);
      map.addLayer(locationsLayer);
      map.on('mousemove', 'locations', onMove);
      map.on('mouseleave', 'locations', onLeave);
      map.on('click', 'locations', onClick);
      mapRef.current = map;
      onReadyRef.current?.(map);
    });

    return () => {
      // Dinleyiciler açıkça kaldırılır; map.remove() haritayı ve kalanları temizler.
      map.off('mousemove', 'locations', onMove);
      map.off('mouseleave', 'locations', onLeave);
      map.off('click', 'locations', onClick);
      popup.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Seçim tek yerde (App) tutulur; harita yalnızca vurguyu günceller. Tablodan gelen seçim de böyle görünür.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const target = { source: 'locations', sourceLayer: 'locations', id: selectedId };
    map.setFeatureState(target, { selected: true });
    return () => { if (mapRef.current) map.setFeatureState(target, { selected: false }); };
  }, [selectedId]);

  // maplibre-gl.css .maplibregl-map'e position:relative verir; dıştaki sarmalayıcı tam ekranı tutar.
  return (
    <div className="absolute inset-0">
      <div ref={container} className="h-full w-full" />
    </div>
  );
}
