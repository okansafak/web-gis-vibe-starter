// Ders 3 · Adım 3: öznitelik tablosu. Veri Supabase'den sayfa sayfa (50 satır) gelir.
// Haritadaki filtre (aynı id listesi) tabloya da uygulanır; seçim App'teki tek state'ten okunur.
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { toCsv, downloadCsv } from '../lib/csv';

export type TableRow = {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  geom: { coordinates: [number, number] };
};

type SortKey = 'name' | 'category' | 'description';
const PAGE_SIZE = 50;
const COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'Ad' },
  { key: 'category', label: 'Kategori' },
  { key: 'description', label: 'Açıklama' },
];

type Props = {
  visibleIds: string[] | null; // null = filtre yok
  selectedId: string | null;
  onRowClick: (row: TableRow) => void;
  version?: number; // Ders 7: veri değişince tablo yeniden okunur
};

export default function AttributeTable({ visibleIds, selectedId, onRowClick, version = 0 }: Props) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<TableRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: 'name', asc: true });
  const [error, setError] = useState<string | null>(null);

  // Filtre ya da sıralama değişince ilk sayfaya dön.
  useEffect(() => { setPage(0); }, [visibleIds, sort]);

  useEffect(() => {
    if (!open) return;
    if (visibleIds && visibleIds.length === 0) { setRows([]); setTotal(0); return; }
    let cancelled = false;
    let q = supabase
      .from('locations')
      .select('id, name, category, description, geom', { count: 'exact' })
      .order(sort.key, { ascending: sort.asc, nullsFirst: false })
      .order('id') // eşit değerlerde sayfalar arası sıra sabit kalsın
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
    // Az veride id listesi yeterli. Binlerce kayıtta filtre bir SQL fonksiyonuna taşınır.
    if (visibleIds) q = q.in('id', visibleIds);
    q.then(({ data, count, error }) => {
      if (cancelled) return;
      if (error) { setError(error.message); return; }
      setError(null);
      setRows((data ?? []) as TableRow[]);
      setTotal(count ?? 0);
    });
    return () => { cancelled = true; };
  }, [open, visibleIds, sort, page, version]);

  // CSV yalnızca görünen sayfayı değil, filtreye uyan TÜM kayıtları içerir (satır sayısı = "N kayıt").
  const [exporting, setExporting] = useState(false);
  const exportCsv = async () => {
    setExporting(true);
    let q = supabase
      .from('locations')
      .select('name, category, description, geom')
      .order(sort.key, { ascending: sort.asc, nullsFirst: false })
      .order('id');
    if (visibleIds) q = q.in('id', visibleIds);
    const { data, error } = await q;
    setExporting(false);
    if (error) { setError(error.message); return; }
    const list = (data ?? []) as Omit<TableRow, 'id'>[];
    const csv = toCsv(
      ['ad', 'kategori', 'açıklama', 'boylam', 'enlem'],
      list.map((r) => [r.name, r.category, r.description, r.geom.coordinates[0], r.geom.coordinates[1]]),
    );
    downloadCsv(`yesil-alanlar-${new Date().toISOString().slice(0, 10)}.csv`, csv);
  };

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, asc: !s.asc } : { key, asc: true }));

  return (
    <section className="pointer-events-auto rounded-t-lg bg-white/95 shadow-md">
      <div className="flex items-center justify-between px-4 py-2">
        <button onClick={() => setOpen((o) => !o)} className="text-sm font-semibold text-gray-800" aria-expanded={open}>
          {open ? '▾' : '▸'} Öznitelik tablosu {open && <span className="font-normal text-gray-500">({total} kayıt)</span>}
        </button>
        {open && (
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded px-2 py-1 hover:bg-gray-100 disabled:opacity-40">‹ Önceki</button>
            <span>Sayfa {page + 1} / {pages}</span>
            <button disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)} className="rounded px-2 py-1 hover:bg-gray-100 disabled:opacity-40">Sonraki ›</button>
            <button disabled={exporting || total === 0} onClick={exportCsv} className="rounded bg-emerald-600 px-2 py-1 font-medium text-white hover:bg-emerald-700 disabled:opacity-40">
              {exporting ? 'Hazırlanıyor…' : 'CSV indir'}
            </button>
          </div>
        )}
      </div>
      {open && (
        <div className="max-h-[35vh] overflow-auto border-t border-gray-200">
          {error && <p className="p-3 text-xs text-red-600">Tablo okunamadı: {error}</p>}
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-gray-50 text-gray-600">
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c.key} className="px-3 py-2">
                    <button onClick={() => toggleSort(c.key)} className="font-semibold hover:text-gray-900">
                      {c.label} {sort.key === c.key ? (sort.asc ? '▲' : '▼') : ''}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => onRowClick(r)}
                  className={`cursor-pointer border-t border-gray-100 ${r.id === selectedId ? 'bg-amber-100' : 'hover:bg-gray-50'}`}
                >
                  <td className="px-3 py-1.5 text-gray-900">{r.name}</td>
                  <td className="px-3 py-1.5">{r.category ?? '—'}</td>
                  <td className="px-3 py-1.5 text-gray-500">{r.description ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
