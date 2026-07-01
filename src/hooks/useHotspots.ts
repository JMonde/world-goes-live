'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Hotspot, HotspotDetail, ContentItem } from '@/types';

export function useNearbyHotspots(lat: number, lng: number, radius = 5000) {
  return useQuery<Hotspot[]>({
    queryKey: ['hotspots', 'nearby', lat, lng, radius],
    queryFn: () => api.hotspots.nearby(lat, lng, radius),
    refetchInterval: 30_000,
    enabled: typeof lat === 'number' && typeof lng === 'number',
  });
}

export function useHotspotDetail(id: string) {
  return useQuery<HotspotDetail>({
    queryKey: ['hotspots', id],
    queryFn: () => api.hotspots.detail(id),
    enabled: !!id,
  });
}

export function useHotspotContent(id: string, page = 1) {
  return useQuery<ContentItem[]>({
    queryKey: ['hotspots', id, 'content', page],
    queryFn: () => api.hotspots.content(id, page),
    enabled: !!id,
  });
}

export function useGlobalTrending() {
  return useQuery<Hotspot[]>({
    queryKey: ['trending', 'global'],
    queryFn: () => api.trending.global(),
    refetchInterval: 120_000,
  });
}
