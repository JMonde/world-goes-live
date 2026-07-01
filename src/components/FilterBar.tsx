'use client';

import { useState } from 'react';
import { Clock, Filter } from 'lucide-react';
import { TIME_RANGES, CONTENT_TYPES } from '@/lib/constants';
import { cn } from '@/lib/utils';

export function FilterBar() {
  const [time, setTime] = useState('1h');
  const [types, setTypes] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  function toggleType(t: string) {
    setTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-white rounded-xl shadow-lg border border-gray-100 px-3 py-2 text-sm w-full"
      >
        <Filter className="w-4 h-4 text-gray-400" />
        <Clock className="w-4 h-4 text-gray-400" />
        <span className="text-gray-600">
          {TIME_RANGES.find((t) => t.value === time)?.label} · {types.length || 'All'} types
        </span>
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 right-0 bg-white rounded-xl shadow-xl border border-gray-100 p-3 z-10">
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-500 mb-2">Time Range</p>
            <div className="flex gap-1">
              {TIME_RANGES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTime(t.value)}
                  className={cn(
                    'text-xs px-2.5 py-1 rounded-full transition',
                    time === t.value ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-2">Content Type</p>
            <div className="flex gap-1 flex-wrap">
              {CONTENT_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => toggleType(t.value)}
                  className={cn(
                    'text-xs px-2.5 py-1 rounded-full transition',
                    types.includes(t.value) ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
