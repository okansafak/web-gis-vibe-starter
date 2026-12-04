// Ders 5 · Adım 2: tarih aralığı filtresi. Filtre haritada (setFilter) uygulanır; yeni karo isteği yapılmaz.
import { useEffect, useState } from 'react';
import type { Map, FilterSpecification } from 'maplibre-gl';
import { supabase } from '../lib/supabase';
import { trDayStart, trDayEnd, toTrYmd } from '../lib/time';

type Props = { map: Map | null };

const timeFilter = (from: number, to: number): FilterSpecification =>
  ['all', ['>=', ['get', 't'], from], ['<=', ['get', 't'], to]];

export default function TimePanel({ map }: Props) {
  const [bounds, setBounds] = useState<{ min: string; max: string } | null>(null);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  // Verinin ilk ve son günü: tarih seçicinin sınırları ve varsayılan aralık
  useEffect(() => {
    Promise.all([
      supabase.from('events').select('event_date').order('event_date', { ascending: true }).limit(1).single(),
      supabase.from('events').select('event_date').order('event_date', { ascending: false }).limit(1).single(),
    ]).then(([a, b]) => {
      if (!a.data || !b.data) return;
      const min = toTrYmd(Date.parse(a.data.event_date));
      const max = toTrYmd(Date.parse(b.data.event_date));
      setBounds({ min, max });
      setStart(min);
      setEnd(max);
    });
  }, []);

  useEffect(() => {
    if (!map || !map.getLayer('events') || !start || !end) return;
    map.setFilter('events', timeFilter(trDayStart(start), trDayEnd(end)));
  }, [map, start, end]);

  return (
    <aside className="pointer-events-auto w-64 rounded-lg bg-white/95 p-4 shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">Zaman</h2>
        <button
          onClick={() => map?.flyTo({ center: [28.6, 40.6], zoom: 6.8 })}
          disabled={!map}
          className="text-[11px] text-sky-700 hover:underline"
        >
          Marmara'yı göster
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
        <label>Başlangıç
          <input type="date" value={start} min={bounds?.min} max={end || bounds?.max}
            onChange={(e) => setStart(e.target.value)} className="mt-0.5 w-full rounded border border-gray-300 px-1 py-0.5" />
        </label>
        <label>Bitiş (dahil)
          <input type="date" value={end} min={start || bounds?.min} max={bounds?.max}
            onChange={(e) => setEnd(e.target.value)} className="mt-0.5 w-full rounded border border-gray-300 px-1 py-0.5" />
        </label>
      </div>
      <p className="mt-2 text-[11px] text-gray-400">Tarihler Türkiye saatiyle (UTC+3).</p>
    </aside>
  );
}
