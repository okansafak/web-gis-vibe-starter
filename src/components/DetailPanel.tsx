import { useEffect, useState } from 'react';
import { supabase, type Location } from '../lib/supabase';

type Props = { selectedId: string | null; onClose: () => void };

const LABELS: Record<keyof Location, string> = {
  id: 'Kimlik',
  name: 'Ad',
  category: 'Kategori',
  description: 'Açıklama',
  created_at: 'Kayıt tarihi',
};

export default function DetailPanel({ selectedId, onClose }: Props) {
  const [row, setRow] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedId) { setRow(null); return; }
    let cancelled = false; // hızlı ardışık tıklamalarda eski yanıt yenisinin üstüne yazmasın
    setError(null);
    supabase
      .from('locations')
      .select('id, name, category, description, created_at')
      .eq('id', selectedId)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setError(error.message);
        else setRow(data as Location);
      });
    return () => { cancelled = true; };
  }, [selectedId]);

  return (
    <aside className="pointer-events-auto w-72 rounded-lg bg-white/95 p-4 shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">Detay</h2>
        {selectedId && (
          <button onClick={onClose} className="text-xs text-gray-500 hover:text-gray-800" aria-label="Detayı kapat">✕</button>
        )}
      </div>
      {!selectedId && <p className="text-xs text-gray-500">Haritada bir nesneye tıklayınca bilgileri burada görünecek.</p>}
      {error && <p className="text-xs text-red-600">Kayıt okunamadı: {error}</p>}
      {selectedId && row && (
        <dl className="space-y-2 text-sm">
          {(Object.keys(LABELS) as (keyof Location)[]).map((k) => (
            <div key={k}>
              <dt className="text-[11px] uppercase tracking-wide text-gray-400">{LABELS[k]}</dt>
              <dd className="break-words text-gray-800">
                {k === 'created_at'
                  ? new Date(row.created_at).toLocaleString('tr-TR')
                  : row[k] || <span className="text-gray-400">—</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
