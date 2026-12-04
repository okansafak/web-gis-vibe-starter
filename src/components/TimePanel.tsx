// Ders 5 · Adım 2–4: tarih aralığı, kaydırıcı, Play/Pause ve ısı haritası.
// Filtre haritada (setFilter) uygulanır; yeni karo isteği yapılmaz.
// Animasyonda geçerli zaman useRef'te durur; her karede React state'i değil yalnızca harita filtresi güncellenir.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Map, FilterSpecification } from 'maplibre-gl';
import { supabase } from '../lib/supabase';
import { trDayStart, trDayEnd, toTrYmd, formatTr, DAY_MS } from '../lib/time';

type Props = { map: Map | null };

const LAYERS = ['events', 'events-heat']; // aynı zaman filtresi ikisine de uygulanır
const WINDOW_MS = 7 * DAY_MS; // animasyonda son 7 gün
const SPEEDS = [
  { label: '1 gün/sn', ms: DAY_MS },
  { label: '1 hafta/sn', ms: 7 * DAY_MS },
  { label: '1 ay/sn', ms: 30 * DAY_MS },
];
const UI_INTERVAL_MS = 100; // kaydırıcı saniyede en fazla 10 kez güncellenir

const timeFilter = (from: number, to: number): FilterSpecification =>
  ['all', ['>=', ['get', 't'], from], ['<=', ['get', 't'], to]];

export default function TimePanel({ map }: Props) {
  const [bounds, setBounds] = useState<{ min: string; max: string } | null>(null);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [playing, setPlaying] = useState(false);
  const [animActive, setAnimActive] = useState(false); // false: aralığın tamamı görünür
  const [speed, setSpeed] = useState(SPEEDS[1].ms);
  const [slider, setSlider] = useState(0);
  const [heat, setHeat] = useState(false);
  const [cumulative, setCumulative] = useState(false); // Birikimli: başlangıç sabit, yalnızca bitiş ilerler
  const current = useRef(0);

  const startMs = start ? trDayStart(start) : 0;
  const endMs = end ? trDayEnd(end) : 0;

  const applyFilter = useCallback((from: number, to: number) => {
    if (!map) return;
    for (const id of LAYERS) if (map.getLayer(id)) map.setFilter(id, timeFilter(from, to));
  }, [map]);
  const applyWindow = useCallback(
    (t: number) => applyFilter(cumulative ? startMs : t - WINDOW_MS, t),
    [applyFilter, cumulative, startMs],
  );

  useEffect(() => {
    if (!map || !map.getLayer('events-heat')) return;
    map.setLayoutProperty('events-heat', 'visibility', heat ? 'visible' : 'none');
  }, [map, heat]);

  // Birikimli seçeneği değişince duraklatılmış görünüm de hemen güncellensin
  useEffect(() => { if (animActive && !playing) applyWindow(current.current); }, [applyWindow, animActive, playing]);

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

  // Animasyon kapalıyken seçili aralığın tamamı görünür
  useEffect(() => {
    if (!start || !end || animActive) return;
    applyFilter(startMs, endMs);
    current.current = startMs;
    setSlider(startMs);
  }, [start, end, startMs, endMs, animActive, applyFilter]);

  // requestAnimationFrame döngüsü: Pause'da ve bileşen kapanınca cancelAnimationFrame
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    const frame = (now: number) => {
      const dt = now - last;
      last = now;
      current.current = Math.min(current.current + (dt / 1000) * speed, endMs);
      applyWindow(current.current);
      if (now - lastUi >= UI_INTERVAL_MS) { setSlider(current.current); lastUi = now; }
      if (current.current >= endMs) { setSlider(endMs); setPlaying(false); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, endMs, applyWindow]);

  const play = () => {
    if (!animActive || current.current >= endMs) current.current = startMs;
    setAnimActive(true);
    setPlaying(true);
  };
  const onSlide = (t: number) => {
    setPlaying(false);
    setAnimActive(true);
    current.current = t;
    setSlider(t);
    applyWindow(t);
  };
  const reset = () => { setPlaying(false); setAnimActive(false); };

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
            onChange={(e) => { reset(); setStart(e.target.value); }} className="mt-0.5 w-full rounded border border-gray-300 px-1 py-0.5" />
        </label>
        <label>Bitiş (dahil)
          <input type="date" value={end} min={start || bounds?.min} max={bounds?.max}
            onChange={(e) => { reset(); setEnd(e.target.value); }} className="mt-0.5 w-full rounded border border-gray-300 px-1 py-0.5" />
        </label>
      </div>

      <input
        type="range" min={startMs} max={endMs} step={DAY_MS / 4} value={slider}
        onChange={(e) => onSlide(Number(e.target.value))}
        disabled={!start || !end}
        aria-label="Zaman kaydırıcısı"
        className="mt-3 w-full"
      />
      <p className="text-center text-xs text-gray-700">
        {animActive ? <>{formatTr(cumulative ? startMs : slider - WINDOW_MS)} – <strong>{formatTr(slider)}</strong> <span className="text-gray-400">({cumulative ? 'birikimli' : 'son 7 gün'})</span></> : 'Aralığın tamamı gösteriliyor'}
      </p>

      <div className="mt-2 flex items-center gap-2">
        <button
          onClick={playing ? () => setPlaying(false) : play}
          disabled={!start || !end}
          className="rounded bg-sky-600 px-3 py-1 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {playing ? '❚❚ Pause' : '▶ Play'}
        </button>
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Hız"
          className="rounded border border-gray-300 px-1 py-1 text-xs">
          {SPEEDS.map((s) => <option key={s.ms} value={s.ms}>{s.label}</option>)}
        </select>
        <button onClick={reset} disabled={!animActive} className="ml-auto text-xs text-gray-500 hover:text-gray-800 disabled:opacity-40">Sıfırla</button>
      </div>
      <div className="mt-2 flex gap-4 text-xs text-gray-700">
        <label className="flex items-center gap-1"><input type="checkbox" checked={heat} onChange={(e) => setHeat(e.target.checked)} disabled={!map} /> Isı haritası</label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={cumulative} onChange={(e) => setCumulative(e.target.checked)} /> Birikimli</label>
      </div>
      <p className="mt-2 text-[11px] text-gray-400">Tarihler Türkiye saatiyle (UTC+3). Isı büyüklüğe göre ağırlıklı.</p>
    </aside>
  );
}
