import { useEffect, useState } from 'react';
import type { Map } from 'maplibre-gl';
import { CATEGORY_COLORS, OTHER_COLOR } from '../lib/supabaseMvt';
import { setTerrainEnabled } from '../lib/terrain';

type Props = {
  map: Map | null;
  categories: string[];
  hidden: Set<string>;
  onToggleCategory: (category: string) => void;
};

export default function LayerPanel({ map, categories, hidden, onToggleCategory }: Props) {
  const [visible, setVisible] = useState(true);
  const [opacity, setOpacity] = useState(1);
  const [eventsVisible, setEventsVisible] = useState(true);
  const [terrain, setTerrain] = useState(false);

  // React state değişince haritayı ayrı bir effect günceller; harita yeniden kurulmaz.
  useEffect(() => {
    if (!map || !map.getLayer('locations')) return;
    map.setLayoutProperty('locations', 'visibility', visible ? 'visible' : 'none');
    map.setPaintProperty('locations', 'circle-opacity', opacity);
    map.setPaintProperty('locations', 'circle-stroke-opacity', opacity);
  }, [map, visible, opacity]);

  useEffect(() => {
    if (!map || !map.getLayer('events')) return;
    map.setLayoutProperty('events', 'visibility', eventsVisible ? 'visible' : 'none');
  }, [map, eventsVisible]);

  const toggleTerrain = (on: boolean) => {
    setTerrain(on);
    if (map) setTerrainEnabled(map, on);
  };

  return (
    <aside className="pointer-events-auto w-64 rounded-lg bg-white/95 p-4 shadow-md">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">Katmanlar</h2>
        <a href="/story" className="text-[11px] text-sky-700 hover:underline">Hikâye →</a>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} disabled={!map} />
        <span className="inline-block h-3 w-3 rounded-full bg-[#1EBE0A]" /> Yeşil alanlar
      </label>

      <fieldset className="mt-2 space-y-1 border-l border-gray-200 pl-4" disabled={!visible}>
        <legend className="sr-only">Kategoriler</legend>
        {categories.map((c) => (
          <label key={c} className="flex items-center gap-2 text-xs text-gray-700">
            <input type="checkbox" checked={!hidden.has(c)} onChange={() => onToggleCategory(c)} />
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: CATEGORY_COLORS[c] ?? OTHER_COLOR }} />
            {c}
          </label>
        ))}
      </fieldset>

      <label className="mt-3 block text-xs text-gray-600">
        Opaklık: %{Math.round(opacity * 100)}
        <input
          type="range" min={0} max={1} step={0.05} value={opacity}
          onChange={(e) => setOpacity(Number(e.target.value))}
          disabled={!map || !visible}
          className="mt-1 w-full"
        />
      </label>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={eventsVisible} onChange={(e) => setEventsVisible(e.target.checked)} disabled={!map} />
        <span className="inline-block h-3 w-3 rounded-full bg-[#E2464B]" /> Depremler
      </label>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={terrain} onChange={(e) => toggleTerrain(e.target.checked)} disabled={!map} />
        ⛰️ 3D arazi ve gölgelendirme
      </label>
      <p className="mt-3 text-[11px] leading-snug text-gray-400">Kaynak: Supabase (PostGIS) · OpenStreetMap katkıcıları · EMSC</p>
    </aside>
  );
}
