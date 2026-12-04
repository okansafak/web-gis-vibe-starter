import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Map, FilterSpecification } from 'maplibre-gl';
import MapView from './components/MapView';
import SearchBar from './components/SearchBar';
import LayerPanel from './components/LayerPanel';
import DetailPanel from './components/DetailPanel';
import StatsPanel from './components/StatsPanel';
import TimePanel from './components/TimePanel';
import AnalysisPanel from './components/AnalysisPanel';
import AuthPanel from './components/AuthPanel';
import AddLocation from './components/AddLocation';
import AttributeTable, { type TableRow } from './components/AttributeTable';
import { useLocationIndex, filterIds } from './lib/useLocationIndex';
import { useSession } from './lib/useSession';
import { refreshLocationTiles } from './lib/refresh';

export default function App() {
  const [map, setMap] = useState<Map | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [minMag, setMinMag] = useState(2.5);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [dataVersion, setDataVersion] = useState(0); // Ders 7: yazma sonrası liste, tablo ve karolar tazelenir
  const { rows, categories } = useLocationIndex(dataVersion);
  const { user, isAdmin } = useSession();

  const onDataChanged = (newSelection?: string | null) => {
    refreshLocationTiles(map);
    setDataVersion((v) => v + 1);
    if (newSelection !== undefined) setSelectedId(newSelection);
  };

  const onSearch = useCallback((q: string) => setQuery(q), []);
  const toggleCategory = (c: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c); else next.add(c);
      return next;
    });

  // Arama + kategori sonucu: tek id listesi (null = filtre yok). Tablo da bunu kullanacak.
  const visibleIds = useMemo(() => filterIds(rows, query, hidden), [rows, query, hidden]);
  const searchIds = useMemo(() => filterIds(rows, query, new Set()), [rows, query]);

  // Harita filtresi: kategori için 'match', ada göre arama için 'in' (id listesi, Türkçe harf kuralıyla süzülmüş).
  useEffect(() => {
    if (!map || !map.getLayer('locations')) return;
    const parts: FilterSpecification[] = [];
    if (hidden.size > 0) {
      parts.push(['match', ['coalesce', ['get', 'category'], 'diğer'], [...hidden], false, true] as FilterSpecification);
    }
    if (searchIds) parts.push(['in', ['get', 'id'], ['literal', searchIds]] as FilterSpecification);
    map.setFilter('locations', parts.length ? (['all', ...parts] as FilterSpecification) : null);
  }, [map, hidden, searchIds]);

  // Tablodan seçim: aynı state güncellenir, harita oraya uçar.
  const onRowClick = (row: TableRow) => {
    setSelectedId(row.id);
    map?.flyTo({ center: row.geom.coordinates, zoom: Math.max(map.getZoom(), 16), essential: true });
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <MapView onReady={setMap} onSelect={setSelectedId} selectedId={selectedId} />
      {/* Paneller haritanın üstünde durur; dar ekranda yan paneller gizlenir, harita kaybolmaz. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center p-3">
        <div className="w-full max-w-md">
          <SearchBar onSearch={onSearch} resultCount={visibleIds ? visibleIds.length : null} />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-10 left-3 top-16 hidden flex-col gap-3 overflow-y-auto md:flex">
        <LayerPanel map={map} categories={categories} hidden={hidden} onToggleCategory={toggleCategory} />
        <StatsPanel minMag={minMag} onMinMagChange={setMinMag} />
        <TimePanel map={map} />
      </div>
      {/* Sağ sütun: giriş her ekranda; detay ve analiz yalnızca geniş ekranda */}
      <div className="pointer-events-none absolute bottom-10 right-14 top-3 flex flex-col items-end gap-3 overflow-y-auto">
        <AuthPanel user={user} />
        {/* Giriş yapmamış kullanıcı ekleme düğmesini görmez (K2) */}
        {user && <AddLocation map={map} categories={categories} onCreated={(id) => onDataChanged(id)} />}
        <div className="hidden flex-col gap-3 md:flex">
          <DetailPanel
            selectedId={selectedId}
            onClose={() => setSelectedId(null)}
            user={user}
            isAdmin={isAdmin}
            version={dataVersion}
            onChanged={(deleted) => onDataChanged(deleted ? null : undefined)}
          />
          <AnalysisPanel map={map} />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3 md:left-auto md:right-14 md:w-[min(720px,calc(100%-6rem))]">
        <AttributeTable visibleIds={visibleIds} selectedId={selectedId} onRowClick={onRowClick} version={dataVersion} />
      </div>
    </div>
  );
}
