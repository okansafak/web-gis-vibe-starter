// Ders 3 · detay paneli; Ders 7 · sahibi (ya da admin) düzenler, sahibi siler.
// Düğmeleri gizlemek yalnızca kolaylıktır; asıl kural veritabanındaki RLS politikalarıdır.
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type Location } from '../lib/supabase';

type Props = {
  selectedId: string | null;
  onClose: () => void;
  user?: User | null;
  isAdmin?: boolean;
  version?: number;
  onChanged?: (deleted: boolean) => void;
};

const FIELDS: { key: keyof Location; label: string }[] = [
  { key: 'id', label: 'Kimlik' },
  { key: 'name', label: 'Ad' },
  { key: 'category', label: 'Kategori' },
  { key: 'description', label: 'Açıklama' },
  { key: 'created_at', label: 'Kayıt tarihi' },
];

export default function DetailPanel({ selectedId, onClose, user, isAdmin = false, version = 0, onChanged }: Props) {
  const [row, setRow] = useState<Location | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: '', category: '', description: '' });

  useEffect(() => {
    setEditing(false);
    if (!selectedId) { setRow(null); return; }
    let cancelled = false; // hızlı ardışık tıklamalarda eski yanıt yenisinin üstüne yazmasın
    setError(null);
    supabase
      .from('locations')
      .select('id, name, category, description, created_at, owner_id')
      .eq('id', selectedId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setError(error.message);
        else setRow(data as Location | null);
      });
    return () => { cancelled = true; };
  }, [selectedId, version]);

  const isOwner = !!user && row?.owner_id === user.id;
  const canEdit = isOwner || (!!user && isAdmin);

  const startEdit = () => {
    if (!row) return;
    setDraft({ name: row.name, category: row.category ?? '', description: row.description ?? '' });
    setEditing(true);
  };

  const save = async () => {
    if (!row) return;
    const { data, error } = await supabase
      .from('locations')
      .update({ name: draft.name.trim(), category: draft.category.trim() || null, description: draft.description.trim() || null })
      .eq('id', row.id)
      .select('id');
    // RLS izin vermezse hata gelmeyebilir; etkilenen satır 0 olur. İkisi de "kaydedilmedi" demektir.
    if (error || !data?.length) { setError(error?.message ?? 'Kaydedilmedi: bu kaydı düzenleme yetkiniz yok.'); return; }
    setEditing(false);
    onChanged?.(false);
  };

  const remove = async () => {
    if (!row || !window.confirm(`"${row.name}" kalıcı olarak silinsin mi?`)) return;
    const { data, error } = await supabase.from('locations').delete().eq('id', row.id).select('id');
    if (error || !data?.length) { setError(error?.message ?? 'Silinmedi: bu kaydı silme yetkiniz yok.'); return; }
    onChanged?.(true);
  };

  const input = 'w-full rounded border border-gray-300 px-2 py-1 text-sm';

  return (
    <aside className="pointer-events-auto w-72 rounded-lg bg-white/95 p-4 shadow-md">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">Detay</h2>
        {selectedId && (
          <button onClick={onClose} className="text-xs text-gray-500 hover:text-gray-800" aria-label="Detayı kapat">✕</button>
        )}
      </div>
      {!selectedId && <p className="text-xs text-gray-500">Haritada bir nesneye tıklayınca bilgileri burada görünecek.</p>}
      {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
      {selectedId && row && !editing && (
        <dl className="space-y-2 text-sm">
          {FIELDS.map(({ key, label }) => (
            <div key={key}>
              <dt className="text-[11px] uppercase tracking-wide text-gray-400">{label}</dt>
              <dd className="break-words text-gray-800">
                {key === 'created_at'
                  ? new Date(row.created_at).toLocaleString('tr-TR')
                  : row[key] || <span className="text-gray-400">—</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {selectedId && row && editing && (
        <div className="space-y-2">
          <input className={input} value={draft.name} maxLength={120} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-label="Ad" />
          <input className={input} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} aria-label="Kategori" />
          <textarea className={input} rows={2} value={draft.description} maxLength={500} onChange={(e) => setDraft({ ...draft, description: e.target.value })} aria-label="Açıklama" />
        </div>
      )}
      {/* Giriş yapmamış kullanıcı düzenleme düğmelerini hiç görmez (K2) */}
      {row && canEdit && (
        <div className="mt-3 flex gap-2 text-xs">
          {editing ? (
            <>
              <button onClick={save} disabled={!draft.name.trim()} className="rounded bg-sky-600 px-2 py-1 font-medium text-white hover:bg-sky-700 disabled:opacity-50">Kaydet</button>
              <button onClick={() => setEditing(false)} className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50">Vazgeç</button>
            </>
          ) : (
            <>
              <button onClick={startEdit} className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-50">Düzenle</button>
              {isOwner && <button onClick={remove} className="rounded border border-red-300 px-2 py-1 text-red-700 hover:bg-red-50">Sil</button>}
            </>
          )}
        </div>
      )}
    </aside>
  );
}
