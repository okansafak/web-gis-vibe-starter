export default function SearchBar() {
  return (
    <div className="pointer-events-auto rounded-lg bg-white/95 shadow-md">
      <input
        type="search"
        placeholder="Yeşil alan ara… (Ders 3)"
        disabled
        className="w-full rounded-lg bg-transparent px-4 py-2 text-sm outline-none"
      />
    </div>
  );
}
