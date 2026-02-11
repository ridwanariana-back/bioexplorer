"use client";

import { useState, useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBar({ initialQuery }: { initialQuery: string }) {
  const [query, setQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isPending, startTransition] = useTransition(); // Hook untuk deteksi loading navigasi
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
  const fetchSuggestions = async () => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    try {
      // Tambahkan encodeURIComponent agar "oak tree" jadi "oak%20tree"
      const res = await fetch(
        `https://api.gbif.org/v1/species/suggest?q=${encodeURIComponent(query)}`
      );
      
      if (!res.ok) throw new Error("Network response was not ok");
      
      const data = await res.json();
      setSuggestions(data.slice(0, 5));
      setShowDropdown(true);
    } catch (err) {
      // Jangan tampilkan error merah di layar, cukup log di console
      console.warn("Autocomplete fetch failed:", err);
      setSuggestions([]); 
    }
  };

  const timeoutId = setTimeout(fetchSuggestions, 300);
  return () => clearTimeout(timeoutId);
}, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleReset = () => {
    setQuery("");
    setActiveSearch("");
    setSuggestions([]);
    router.push("/");
  };

  const handleSelect = (name: string) => {
    // startTransition membuat isPending menjadi true sampai halaman tujuan selesai dimuat
    startTransition(() => {
      setActiveSearch(name);
      setQuery("");
      setShowDropdown(false);
      setSuggestions([]);
      router.push(`/?q=${encodeURIComponent(name)}`);
    });
  };

  return (
    <div className="max-w-2xl mx-auto relative" ref={dropdownRef}>
      {/* Overlay Loading saat pindah halaman */}
      {isPending && (
        <div className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-[10000] flex items-center justify-center cursor-wait">
          <div className="bg-white p-4 rounded-2xl shadow-2xl flex items-center gap-3 border border-green-100">
            <div className="w-5 h-5 border-2 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
            <span className="text-sm font-bold text-slate-700">Exploring the Data Forest<br/>Please wait a moment...</span>
          </div>
        </div>
      )}

      {activeSearch && (
        <div className="flex justify-center items-center gap-2 mb-3 animate-in fade-in slide-in-from-top-2">
          <p className="text-green-100 text-sm">
            Result for : <span className="font-bold italic">"{activeSearch}"</span>
          </p>
          <button onClick={handleReset} className="text-[10px] bg-green-800/40 hover:bg-red-500 text-white px-2 py-1 rounded-full transition-all">
            Delete ✕
          </button>
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); if(query) handleSelect(query); }} className="flex gap-2 relative">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type in Latin or English (example: Panthera tigris, etc...)"
            className="w-full p-4 pl-6 pr-12 rounded-2xl text-slate-800 shadow-2xl focus:ring-4 focus:ring-green-400 outline-none transition-all"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">✕</button>
          )}
        </div>
        <button type="submit" className="bg-slate-900 text-white px-8 rounded-2xl font-bold shadow-xl hover:bg-slate-800 active:scale-95 transition-all">
          Search
        </button>
      </form>

      {showDropdown && suggestions.length > 0 && (
        <div className="absolute w-full bg-white mt-2 rounded-2xl shadow-2xl border border-slate-100 z-[9999] overflow-hidden animate-in zoom-in-95 duration-200">
          {suggestions.map((item) => (
            <div
              key={item.key}
              onClick={() => handleSelect(item.canonicalName)}
              className="p-4 hover:bg-green-50 cursor-pointer flex justify-between items-center border-b last:border-none group"
            >
              <div className="text-left">
                <p className="font-bold text-slate-800 group-hover:text-green-700">{item.canonicalName}</p>
                <p className="text-xs italic text-slate-500">{item.scientificName}</p>
              </div>
              <div className="flex gap-2">
                <span className={`text-[9px] font-black px-2 py-1 rounded-md uppercase border ${
                  item.kingdom === 'Animalia' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-green-50 text-green-600 border-green-100'
                }`}>
                  {item.kingdom}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}