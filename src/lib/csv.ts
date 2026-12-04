// Ders 3 · Adım 4: Excel'de Türkçe karakterleri bozmadan açılan CSV.
// - Başta UTF-8 BOM (\uFEFF): Excel dosyanın UTF-8 olduğunu buradan anlar; yoksa ş, ğ, İ bozulur.
// - Ayraç noktalı virgül: Türkçe Windows'ta Excel virgülü ondalık işareti sayar, sütunları ';' ile ayırır.
// - "sep=;" satırı EKLENMEZ: o satır varken Excel BOM'u yok sayar.

const SEP = ';';

function cell(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'number' ? String(v).replace('.', ',') : String(v);
  // Ayraç, tırnak ya da satır sonu içeren hücre tırnağa alınır; içteki tırnak ikilenir.
  return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  return '\uFEFF' + [headers, ...rows].map((r) => r.map(cell).join(SEP)).join('\r\n');
}

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
