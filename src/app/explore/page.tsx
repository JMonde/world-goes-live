'use client';

import { Navbar } from '@/components/Navbar';
import { HotspotCard } from '@/components/HotspotCard';
import { useGlobalTrending } from '@/hooks/useHotspots';
import { Compass } from 'lucide-react';

export default function ExplorePage() {
  const { data: hotspots, isLoading } = useGlobalTrending();

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-20 pb-12">
        <div className="flex items-center gap-3 mb-8">
          <Compass className="w-6 h-6 text-brand" />
          <h1 className="text-2xl font-bold">Trending Hotspots</h1>
        </div>

        {isLoading && (
          <div className="text-center py-12 text-gray-500">Loading hotspots...</div>
        )}

        {!isLoading && (!hotspots || hotspots.length === 0) && (
          <div className="text-center py-12 text-gray-500">
            No active hotspots right now. Check back soon!
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {hotspots?.map((h) => (
            <HotspotCard key={h.id} hotspot={h} />
          ))}
        </div>
      </main>
    </div>
  );
}
