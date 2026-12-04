import { useEffect, useState } from 'react';
import type { Map } from 'maplibre-gl';

type Props = { map: Map | null };

export default function LayerPanel({ map }: Props) {
  const [visible, setVisible] = useState(true);
  const [opacity, setOpacity] = useState(1);

  // React state değişince haritayı ayrı bir effect günceller; harita yeniden kurulmaz.
  useEffect(() => {
    if (!map || !map.getLayer('locations')) return;
    map.setLayoutProperty('locations', 'visibility', visible ? 'visible' : 'none');
    map.setPaintProperty('locations', 'circle-opacity', opacity);
    map.setPaintProperty('locations', 'circle-stroke-opacity', opacity);
  }, [map, visible, opacity]);

  return (
    <aside className="pointer-events-auto w-64 rounded-lg bg-white/95 p-4 shadow-md">
      <h2 className="mb-3 text-sm font-semibold text-gray-800">Katmanlar</h2>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} disabled={!map} />
        <span className="inline-block h-3 w-3 rounded-full bg-[#1EBE0A]" /> Yeşil alanlar
      </label>
      <label className="mt-3 block text-xs text-gray-600">
        Opaklık: %{Math.round(opacity * 100)}
        <input
          type="range" min={0} max={1} step={0.05} value={opacity}
          onChange={(e) => setOpacity(Number(e.target.value))}
          disabled={!map || !visible}
          className="mt-1 w-full"
        />
      </label>
      <p className="mt-3 text-[11px] leading-snug text-gray-400">Kaynak: Supabase (PostGIS) · OpenStreetMap katkıcıları</p>
    </aside>
  );
}
