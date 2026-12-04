// Ders 4 · Adım 2: aylara göre deprem sayısı. Veri events_by_month'tan gelir (sayma veritabanında).
// Grafik bir kez yaratılır; filtre değişince yalnızca verisi değişir (chart.update), bileşen kapanınca destroy.
import { useEffect, useRef, useState } from 'react';
import { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip } from 'chart.js';
import { supabase } from '../lib/supabase';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

type MonthRow = { ay: string; sayi: number };

/** Veritabanı yalnızca deprem olan ayları döndürür; aradaki boş aylar 0 olarak eklenir ki eksen sırayla aksın. */
function fillMonths(rows: MonthRow[]): { labels: string[]; values: number[] } {
  if (rows.length === 0) return { labels: [], values: [] };
  const byMonth = new Map(rows.map((r) => [r.ay.slice(0, 7), Number(r.sayi)]));
  const labels: string[] = [];
  const values: number[] = [];
  const d = new Date(`${rows[0].ay.slice(0, 7)}-01T00:00:00Z`);
  const end = rows[rows.length - 1].ay.slice(0, 7);
  for (;;) {
    const key = d.toISOString().slice(0, 7);
    labels.push(d.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric', timeZone: 'UTC' }));
    values.push(byMonth.get(key) ?? 0);
    if (key === end) break;
    d.setUTCMonth(d.getUTCMonth() + 1);
  }
  return { labels, values };
}

export default function MonthlyChart({ minMag }: { minMag: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chart = useRef<Chart<'bar'> | null>(null);
  const [sum, setSum] = useState<number | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    chart.current = new Chart(canvas.current, {
      type: 'bar',
      data: { labels: [], datasets: [{ label: 'Deprem sayısı', data: [], backgroundColor: '#E2464B' }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        scales: {
          x: { ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 6, font: { size: 10 } }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { precision: 0, font: { size: 10 } } },
        },
        plugins: { tooltip: { callbacks: { label: (c) => `${c.parsed.y} deprem` } } },
      },
    });
    return () => { chart.current?.destroy(); chart.current = null; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    supabase.rpc('events_by_month', { min_mag: minMag }).then(({ data, error }) => {
      if (cancelled || error || !chart.current) return;
      const rows = (data ?? []) as MonthRow[];
      const { labels, values } = fillMonths(rows);
      chart.current.data.labels = labels;
      chart.current.data.datasets[0].data = values;
      chart.current.update();
      setSum(values.reduce((a, b) => a + b, 0));
    });
    return () => { cancelled = true; };
  }, [minMag]);

  return (
    <div className="mt-3">
      <div className="mb-1 flex justify-between text-[11px] text-gray-500">
        <span>Aylara göre deprem sayısı</span>
        {sum !== null && <span>toplam {sum.toLocaleString('tr-TR')}</span>}
      </div>
      <div className="h-32"><canvas ref={canvas} aria-label="Aylara göre deprem sayısı grafiği" /></div>
    </div>
  );
}
