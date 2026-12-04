// Ders 6 · Adım 3–4: kaydırmalı hikâye haritası (/story) ve timeRange bölümünde zaman animasyonu.
// Bölüm ekranın ortasına gelince IntersectionObserver ile algılanır, kamera flyTo ile o bölüme gider.
import { useEffect, useRef, useState } from 'react';
import type { Map } from 'maplibre-gl';
import MapView from '../components/MapView';
import { STORY_LAYERS, type Story, type StoryStep } from './types';
import { animateTime, setTimeFilter } from '../lib/timeAnimation';
import { trDayStart, trDayEnd, DAY_MS } from '../lib/time';

const STORY_SPEED = 7 * DAY_MS; // saniyede 1 hafta: bir yıl ≈ 52 sn

function applyStep(map: Map, step: StoryStep) {
  map.flyTo({ ...step.camera, pitch: step.camera.pitch ?? 0, bearing: step.camera.bearing ?? 0, duration: 2500, essential: true });
  for (const id of STORY_LAYERS) {
    if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', step.layers.includes(id) ? 'visible' : 'none');
  }
}

export default function StoryPage() {
  const [story, setStory] = useState<Story | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [map, setMap] = useState<Map | null>(null);
  const [active, setActive] = useState(0);
  const sections = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    fetch('/story.json')
      .then((r) => { if (!r.ok) throw new Error(`story.json okunamadı (${r.status})`); return r.json(); })
      .then(setStory)
      .catch((e: Error) => setError(e.message));
  }, []);

  // Ekranın ortasındaki bölüm etkin bölüm olur
  useEffect(() => {
    if (!story) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sections.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [story]);

  useEffect(() => {
    if (map && story?.steps[active]) applyStep(map, story.steps[active]);
  }, [map, story, active]);

  // timeRange olan bölümde Ders 5'in animasyonu o aralıkta oynar (depremler birikerek belirir).
  // Bölümden çıkınca ya da sayfadan ayrılınca animasyon durur ve tarih filtresi temizlenir.
  useEffect(() => {
    const range = story?.steps[active]?.timeRange;
    if (!map || !range) return;
    const from = trDayStart(range[0]);
    const to = trDayEnd(range[1]);
    const stop = animateTime({ from, to, speed: STORY_SPEED, onFrame: (t) => setTimeFilter(map, [from, t]) });
    return () => { stop(); setTimeFilter(map, null); };
  }, [map, story, active]);

  return (
    // Mobilde harita üstte (yapışık), metin altta; geniş ekranda metin solda, harita sağda
    <div className="h-full overflow-y-auto bg-stone-50">
      <div className="md:grid md:grid-cols-[minmax(320px,2fr)_3fr]">
        <div className="sticky top-0 z-10 h-[45vh] md:order-2 md:h-screen">
          <div className="relative h-full w-full"><MapView onReady={setMap} /></div>
        </div>

        <main className="px-5 md:order-1 md:px-10">
          <header className="py-8">
            <a href="/" className="text-xs text-sky-700 hover:underline">← Haritaya dön</a>
            <h1 className="mt-2 text-2xl font-bold text-gray-900">{story?.title ?? 'Hikâye'}</h1>
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </header>
          {story?.steps.map((step, i) => (
            <section
              key={step.id}
              ref={(el) => { sections.current[i] = el; }}
              data-index={i}
              className="flex min-h-[70vh] items-center py-8"
            >
              <article className={`rounded-xl bg-white p-6 shadow-sm transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-40'}`}>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{i + 1} / {story.steps.length}</p>
                <h2 className="mt-1 text-lg font-semibold text-gray-900">{step.title}</h2>
                {step.image && <img src={step.image} alt="" className="mt-3 w-full rounded-lg" />}
                <p className="mt-2 leading-relaxed text-gray-700">{step.text}</p>
              </article>
            </section>
          ))}
          <div className="h-[40vh]" />
        </main>
      </div>
    </div>
  );
}
