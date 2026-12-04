import { useState } from 'react';
import type { Map } from 'maplibre-gl';
import MapView from './components/MapView';
import SearchBar from './components/SearchBar';
import LayerPanel from './components/LayerPanel';
import DetailPanel from './components/DetailPanel';

export default function App() {
  const [map, setMap] = useState<Map | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <MapView onReady={setMap} onSelect={setSelectedId} />
      {/* Paneller haritanın üstünde durur; dar ekranda yan paneller gizlenir, harita kaybolmaz. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-3">
        <div className="w-full max-w-md"><SearchBar /></div>
      </div>
      <div className="pointer-events-none absolute left-3 top-16 hidden md:block"><LayerPanel map={map} /></div>
      <div className="pointer-events-none absolute right-14 top-16 hidden md:block"><DetailPanel selectedId={selectedId} onClose={() => setSelectedId(null)} /></div>
    </div>
  );
}
