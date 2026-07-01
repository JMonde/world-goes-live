'use client';

import { useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export function SearchBar() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<{ id: string; name: string }[]>([]);
  const router = useRouter();

  const search = useCallback(async (query: string) => {
    setQ(query);
    if (query.length < 2) { setResults([]); return; }
    try {
      const data = await api.locations.search(query);
      setResults((data as any).results || []);
    } catch { setResults([]); }
  }, []);

  return (
    <div className="relative">
      <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-100 px-3 py-2">
        <Search className="w-4 h-4 text-gray-400 mr-2" />
        <input
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Search locations..."
          className="flex-1 text-sm outline-none bg-transparent"
        />
      </div>
      {results.length > 0 && (
        <div className="absolute top-full mt-1 left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 py-1 max-h-48 overflow-y-auto">
          {results.map((r) => (
            <button
              key={r.id}
              onClick={() => { router.push(`/hotspot/${r.id}`); setResults([]); setQ(''); }}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition"
            >
              {r.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
