import { useEffect, useState } from 'react';

type Props = { onSearch: (q: string) => void; resultCount: number | null };

export default function SearchBar({ onSearch, resultCount }: Props) {
  const [text, setText] = useState('');

  // Debounce: yazım 300 ms durunca filtre uygulanır; her tuşta harita yeniden süzülmez.
  useEffect(() => {
    const t = setTimeout(() => onSearch(text), 300);
    return () => clearTimeout(t);
  }, [text, onSearch]);

  return (
    <div className="pointer-events-auto flex items-center rounded-lg bg-white/95 shadow-md">
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Yeşil alan ara… (ör. moda, ÇAMLIK)"
        aria-label="Yeşil alan ara"
        className="w-full rounded-lg bg-transparent px-4 py-2 text-sm outline-none"
      />
      {resultCount !== null && (
        <span className="whitespace-nowrap pr-3 text-xs text-gray-500">{resultCount} sonuç</span>
      )}
    </div>
  );
}
