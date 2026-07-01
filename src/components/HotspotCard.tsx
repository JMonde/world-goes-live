'use client';

import Link from 'next/link';
import { activityColor, timeAgo } from '@/lib/utils';
import type { Hotspot } from '@/types';
import { MapPin, Radio, Image } from 'lucide-react';

export function HotspotCard({ hotspot }: { hotspot: Hotspot }) {
  return (
    <Link
      href={`/hotspot/${hotspot.id}`}
      className="block bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <MapPin className="w-3.5 h-3.5" />
          <span>{hotspot.geo_center.lat.toFixed(2)}, {hotspot.geo_center.lng.toFixed(2)}</span>
        </div>
        <span className={`text-sm font-bold px-2 py-0.5 rounded-full border ${activityColor(hotspot.activity_score)}`}>
          {hotspot.activity_score.toFixed(0)}
        </span>
      </div>

      {hotspot.summary_text && (
        <p className="text-sm text-gray-700 line-clamp-2 mb-3">{hotspot.summary_text}</p>
      )}

      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Image className="w-3 h-3" /> {hotspot.media_count}
        </span>
        <span className="flex items-center gap-1">
          <Radio className="w-3 h-3" /> {hotspot.live_stream_count}
        </span>
        <span>{timeAgo(hotspot.updated_at)}</span>
      </div>

      {hotspot.trending_hashtags && hotspot.trending_hashtags.length > 0 && (
        <div className="flex gap-1 mt-2 flex-wrap">
          {hotspot.trending_hashtags.slice(0, 3).map((t) => (
            <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
              #{t}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
