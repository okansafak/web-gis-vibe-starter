// Ders 7 · Adım 2: giriş yapmış kullanıcı haritaya tıklayıp yeni yeşil alan ekler.
// owner_id veritabanında varsayılan olarak auth.uid() olur; tarayıcı göndermez, RLS denetler.
import { useEffect, useState, type FormEvent } from 'react';
import type { Map, MapMouseEvent } from 'maplibre-gl';
import { supabase } from '../lib/supabase';

type Props = { map: Map | null; categories: string[]; onCreated: (id: string) => void };

export default function AddLocation({ map, categories, onCreated }: Props) {
  const [picking, setPicking] = useState(false);
  const [point, setPoint] = useState<[number, number] | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('park');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!map || !picking) return;
    map.getCanvas().style.cursor = 'crosshair';
    const onClick = (e: MapMouseEvent) => { setPoint([e.lngLat.lng, e.lngLat.lat]); setPicking(false); };
    map.once('click', onClick);
    return () => { map.off('click', onClick); map.getCanvas().style.cursor = ''; };
  }, [map, picking]);

  const reset = () => { setPoint(null); setPicking(false); setName(''); setDescription(''); setError(null); };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!point) return;
    setBusy(true);
    const { data, error } = await supabase
      .from('locations')
      .insert({
        name: name.trim(),
        category,
        description: description.trim() || null,
        geom: `SRID=4326;POINT(${point[0]} ${point[1]})`,
      })
      .select('id')
      .single();
    setBusy(false);
    if (error) { setError(error.message); return; }
    reset();
    onCreated(data.id);
  };

  if (!point) {
    return (
      <button
        onClick={() => setPicking((p) => !p)}
        disabled={!map}
        className="pointer-events-auto rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-md hover:bg-emerald-700 disabled:opacity-50"
      >
        {picking ? 'Haritada yeri seçin… (iptal)' : '+ Yeşil alan ekle'}
      </button>
    );
  }

  return (
    <form onSubmit={save} className="pointer-events-auto w-72 space-y-2 rounded-lg bg-white/95 p-3 text-xs shadow-md">
      <h2 className="text-sm font-semibold text-gray-800">Yeni yeşil alan</h2>
      <p className="text-gray-500">Konum: {point[1].toFixed(5)}, {point[0].toFixed(5)}</p>
      <input required maxLength={120} placeholder="Ad" value={name} onChange={(e) => setName(e.target.value)}
        className="w-full rounded border border-gray-300 px-2 py-1" />
      <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1">
        {[...new Set(['park', ...categories])].map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <textarea maxLength={500} rows={2} placeholder="Açıklama (isteğe bağlı)" value={description}
        onChange={(e) => setDescription(e.target.value)} className="w-full rounded border border-gray-300 px-2 py-1" />
      {error && <p className="text-red-600">Kaydedilemedi: {error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy || !name.trim()} className="flex-1 rounded bg-emerald-600 px-2 py-1 font-medium text-white hover:bg-emerald-700 disabled:opacity-50">Kaydet</button>
        <button type="button" onClick={reset} className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50">Vazgeç</button>
      </div>
    </form>
  );
}
