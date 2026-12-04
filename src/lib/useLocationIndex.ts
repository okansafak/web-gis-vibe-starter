// Ders 3 · Adım 2: arama ve kategori filtresi için hafif bir dizin (id, ad, kategori).
// Filtre sonucu tek bir id listesidir: harita da tablo da aynı listeyi kullanır (K5).
import { useEffect, useMemo, useState } from 'react';
import { supabase } from './supabase';

export type IndexRow = { id: string; name: string; category: string | null };

/** Türkçe kurallarıyla küçük harf: "İ" → "i", "I" → "ı" (toLowerCase bunu yapmaz). */
export const trLower = (s: string) => s.toLocaleLowerCase('tr-TR');

export function useLocationIndex(version = 0) {
  const [rows, setRows] = useState<IndexRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('locations')
      .select('id, name, category')
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setRows((data ?? []) as IndexRow[]);
      });
  }, [version]); // Ders 7: kayıt eklenince/değişince yeniden okunur

  const categories = useMemo(
    () => [...new Set(rows.map((r) => r.category ?? 'diğer'))].sort((a, b) => a.localeCompare(b, 'tr')),
    [rows],
  );

  return { rows, categories, error };
}

/** Arama metni ve açık kategorilere uyan id'ler. Filtre yoksa null (her şey görünür). */
export function filterIds(rows: IndexRow[], query: string, hidden: Set<string>): string[] | null {
  const q = trLower(query.trim());
  if (!q && hidden.size === 0) return null;
  return rows
    .filter((r) => !hidden.has(r.category ?? 'diğer'))
    .filter((r) => !q || trLower(r.name).includes(q))
    .map((r) => r.id);
}
