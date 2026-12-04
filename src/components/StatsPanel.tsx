// Ders 4 · Adım 1–2: KPI kartları ve aylık grafik; ikisi de aynı minMag'i kullanır. Sayılar veritabanında hesaplanır (event_stats), tarayıcıda satır sayılmaz.
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import MonthlyChart from './MonthlyChart';

type Stats = { toplam: number; en_buyuk: number | null; son_30_gun: number };
export const MAG_OPTIONS = [2.5, 3, 3.5, 4, 4.5, 5];

type Props = { minMag: number; onMinMagChange: (m: number) => void };

function Kpi({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-md bg-gray-50 p-2 text-center">
      <div className="text-lg font-semibold text-gray-900">{value}</div>
      <div className="text-[11px] leading-tight text-gray-500">{label}</div>
      <div className="text-[10px] text-gray-400">{unit}</div>
    </div>
  );
}

export default function StatsPanel({ minMag, onMinMagChange }: Props) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase.rpc('event_stats', { min_mag: minMag }).single().then(({ data, error }) => {
      if (cancelled) return;
      if (error) setError(error.message);
      else { setError(null); setStats(data as Stats); }
    });
    return () => { cancelled = true; };
  }, [minMag]);

  return (
    <aside className="pointer-events-auto w-64 rounded-lg bg-white/95 p-4 shadow-md">
      <h2 className="mb-2 text-sm font-semibold text-gray-800">Deprem istatistikleri</h2>
      <label className="mb-3 flex items-center justify-between text-xs text-gray-600">
        En küçük büyüklük
        <select
          value={minMag}
          onChange={(e) => onMinMagChange(Number(e.target.value))}
          className="rounded border border-gray-300 px-1 py-0.5"
        >
          {MAG_OPTIONS.map((m) => <option key={m} value={m}>M ≥ {m.toLocaleString('tr-TR')}</option>)}
        </select>
      </label>
      {error && <p className="text-xs text-red-600">İstatistik okunamadı: {error}</p>}
      <div className="grid grid-cols-3 gap-2">
        <Kpi label="Toplam deprem" value={stats ? stats.toplam.toLocaleString('tr-TR') : '…'} unit="adet" />
        <Kpi label="En büyük" value={stats?.en_buyuk != null ? `M ${Number(stats.en_buyuk).toLocaleString('tr-TR')}` : '—'} unit="büyüklük" />
        <Kpi label="Son 30 gün" value={stats ? stats.son_30_gun.toLocaleString('tr-TR') : '…'} unit="adet" />
      </div>
      <MonthlyChart minMag={minMag} />
      <p className="mt-3 text-[11px] leading-snug text-gray-400">Kaynak: EMSC (2021–2026, Marmara çevresi)</p>
    </aside>
  );
}
