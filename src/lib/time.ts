// Ders 5 · Tarih yardımcıları. Veritabanı ve karşılaştırma UTC milisaniye; ekranda Türkiye saati.
// Türkiye 2016'dan beri yıl boyu UTC+3 kullanır (yaz saati yok).
export const TR_OFFSET_MS = 3 * 60 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

/** "2025-04-23" (Türkiye günü) → o günün başlangıcı, UTC milisaniye */
export function trDayStart(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  return Date.UTC(y, m - 1, d) - TR_OFFSET_MS;
}

/** Bitiş günü dahil: o Türkiye gününün son milisaniyesi */
export function trDayEnd(ymd: string): number {
  return trDayStart(ymd) + DAY_MS - 1;
}

/** UTC milisaniye → "2025-04-23" (Türkiye günü), tarih seçici için */
export function toTrYmd(ms: number): string {
  return new Date(ms + TR_OFFSET_MS).toISOString().slice(0, 10);
}

export function formatTr(ms: number): string {
  return new Date(ms).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });
}
