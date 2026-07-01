'use client';

import { useParams } from 'next/navigation';
import { useHotspotDetail, useHotspotContent } from '@/hooks/useHotspots';
import { ActivityScore } from '@/components/ActivityScore';
import { Navbar } from '@/components/Navbar';
import { timeAgo } from '@/lib/utils';
import { MapPin, Radio, Image, Eye, ThumbsUp } from 'lucide-react';
import type { ContentItem } from '@/types';

export default function HotspotPage() {
  const { id } = useParams<{ id: string }>();
  const { data: hotspot, isLoading } = useHotspotDetail(id);
  const { data: content } = useHotspotContent(id);

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!hotspot) return <div className="p-8 text-center text-gray-500">Hotspot not found</div>;

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 pt-20 pb-12">
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <MapPin className="w-4 h-4" />
              {hotspot.geo_center.lat.toFixed(4)}, {hotspot.geo_center.lng.toFixed(4)}
            </div>
            <h1 className="text-2xl font-bold">Activity Hotspot</h1>
          </div>
          <ActivityScore score={hotspot.activity_score} size="lg" />
        </div>

        {hotspot.summary_text && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
            <p className="text-gray-800">{hotspot.summary_text}</p>
            <p className="text-xs text-gray-400 mt-2">Updated {timeAgo(hotspot.summary_generated_at || hotspot.updated_at)}</p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <Image className="w-5 h-5 mx-auto mb-1 text-brand" />
            <div className="text-xl font-bold">{hotspot.media_count}</div>
            <div className="text-xs text-gray-500">Media</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <Radio className="w-5 h-5 mx-auto mb-1 text-brand" />
            <div className="text-xl font-bold">{hotspot.live_stream_count}</div>
            <div className="text-xs text-gray-500">Live</div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 text-center">
            <div className="text-xl font-bold capitalize">{hotspot.mood_label || 'N/A'}</div>
            <div className="text-xs text-gray-500">Mood</div>
          </div>
        </div>

        {hotspot.trending_hashtags && hotspot.trending_hashtags.length > 0 && (
          <div className="flex gap-2 mb-6 flex-wrap">
            {hotspot.trending_hashtags.map((t: string) => (
              <span key={t} className="bg-brand/10 text-brand text-sm px-3 py-1 rounded-full">#{t}</span>
            ))}
          </div>
        )}

        <h2 className="text-lg font-semibold mb-4">Content</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {content?.map((item: ContentItem) => (
            <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {item.thumbnail_url && (
                <img src={item.thumbnail_url} alt={item.title} className="w-full h-36 object-cover" />
              )}
              <div className="p-3">
                <h3 className="text-sm font-medium truncate">{item.title}</h3>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                  <span>{item.source_type}</span>
                  {item.is_live && <span className="text-red-500 font-semibold">● LIVE</span>}
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{item.view_count}</span>
                  <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{item.like_count}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
