'use client';

import { useRef, useEffect } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useTheme } from 'next-themes';
import type { Hotspot } from '@/types';

const LIGHT_TILE = 'https://tiles.openfreemap.org/styles/liberty';
const DARK_TILE = 'https://tiles.openfreemap.org/styles/dark';

interface Props {
  hotspots: Hotspot[];
  center: [number, number];
  zoom: number;
  onMove: (center: [number, number], zoom: number) => void;
  onSelect: (h: Hotspot | null) => void;
}

export default function MapView({ hotspots, center, zoom, onMove, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!container.current || map.current) return;
    const style = resolvedTheme === 'dark' ? DARK_TILE : LIGHT_TILE;
    map.current = new maplibregl.Map({
      container: container.current,
      style,
      center,
      zoom,
    });
    map.current.addControl(new maplibregl.NavigationControl(), 'bottom-right');

    map.current.on('moveend', () => {
      if (!map.current) return;
      const c = map.current.getCenter();
      onMove([c.lng, c.lat], map.current.getZoom());
    });

    return () => { map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    if (!map.current) return;
    markers.current.forEach((m) => m.remove());
    markers.current = [];

    hotspots.forEach((h, i) => {
      const size = Math.max(14, Math.min(h.activity_score, 100) / 3);
      const intensity = Math.min(h.activity_score / 100, 1);
      const glow = Math.round(6 + intensity * 14);
      const duration = Math.max(1.2, 2.6 - intensity * 1.2);
      const delay = i * 0.15;

      const el = document.createElement('div');
      el.className = 'hotspot-marker';
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.setProperty('--size', String(size));
      el.style.setProperty('--intensity', String(intensity));
      el.style.setProperty('--glow', String(glow));
      el.style.setProperty('--duration', `${duration}s`);
      el.style.setProperty('--delay', `${delay}s`);

      const dot = document.createElement('div');
      dot.className = 'hotspot-dot';

      const ring1 = document.createElement('div');
      ring1.className = 'hotspot-ring';

      const ring2 = document.createElement('div');
      ring2.className = 'hotspot-ring';

      el.appendChild(dot);
      el.appendChild(ring1);
      el.appendChild(ring2);

      const m = new maplibregl.Marker({ element: el })
        .setLngLat([h.geo_center.lng, h.geo_center.lat])
        .addTo(map.current!);

      m.getElement().addEventListener('click', (e) => {
        e.stopPropagation();
        onSelect(h);
      });

      markers.current.push(m);
    });
  }, [hotspots, onSelect]);

  useEffect(() => {
    if (!map.current) return;
    const style = resolvedTheme === 'dark' ? DARK_TILE : LIGHT_TILE;
    map.current.setStyle(style);
  }, [resolvedTheme]);

  return <div ref={container} className="w-full h-full" />;
}
