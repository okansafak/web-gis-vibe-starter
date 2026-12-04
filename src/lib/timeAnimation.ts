// Ders 5–6 · Ortak zaman animasyonu. Zaman panelinde ve hikâyedeki timeRange bölümünde aynı kod kullanılır.
// requestAnimationFrame ile ilerler; döndürdüğü fonksiyon cancelAnimationFrame ile durdurur.
import type { Map, FilterSpecification } from 'maplibre-gl';

export const EVENT_LAYERS = ['events', 'events-heat'];

export const timeFilter = (from: number, to: number): FilterSpecification =>
  ['all', ['>=', ['get', 't'], from], ['<=', ['get', 't'], to]];

/** Deprem katmanlarına zaman filtresi uygular; null filtreyi kaldırır. */
export function setTimeFilter(map: Map, range: [number, number] | null) {
  for (const id of EVENT_LAYERS) {
    if (map.getLayer(id)) map.setFilter(id, range ? timeFilter(range[0], range[1]) : null);
  }
}

type Options = {
  from: number;          // başlangıç zamanı (UTC ms)
  to: number;            // bitiş zamanı (UTC ms)
  speed: number;         // saniyede ilerleyen süre (ms)
  onFrame: (t: number) => void;
  onEnd?: () => void;
};

export function animateTime({ from, to, speed, onFrame, onEnd }: Options): () => void {
  let raf = 0;
  let t = from;
  let last = performance.now();
  const frame = (now: number) => {
    t = Math.min(t + ((now - last) / 1000) * speed, to);
    last = now;
    onFrame(t);
    if (t >= to) { onEnd?.(); return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
