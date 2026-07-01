'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/Navbar';
import { SearchBar } from '@/components/SearchBar';
import { FilterBar } from '@/components/FilterBar';
import { useNearbyHotspots } from '@/hooks/useHotspots';
import { HotspotInfoPanel } from '@/components/HotspotInfoPanel';
import type { Hotspot } from '@/types';

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false });

export default function HomePage() {
  const [viewport, setViewport] = useState({ lat: 20, lng: 0, zoom: 2 });
  const [selected, setSelected] = useState<Hotspot | null>(null);
  const { data: hotspots } = useNearbyHotspots(viewport.lat, viewport.lng);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <Navbar />

      <div className="absolute top-16 left-4 z-10 flex flex-col gap-2 w-72">
        <SearchBar />
        <FilterBar />
      </div>

      <MapView
        hotspots={hotspots ?? []}
        center={[viewport.lng, viewport.lat]}
        zoom={viewport.zoom}
        onMove={(c, z) => setViewport({ lat: c[1], lng: c[0], zoom: z })}
        onSelect={setSelected}
      />

      {selected && (
        <HotspotInfoPanel hotspot={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
