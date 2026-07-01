'use client';

import { useHotspotContent } from '@/hooks/useHotspots';
import { activityBg, cn } from '@/lib/utils';
import { X, ExternalLink, MapPin, Users, Eye, ThumbsUp, MessageCircle, Play, Radio } from 'lucide-react';
import type { Hotspot, ContentItem } from '@/types';

interface Props {
  hotspot: Hotspot;
  onClose: () => void;
}

function hotspotName(h: Hotspot): string {
  const parts = h.id.replace('hotspot-', '').split('-');
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

function contentIcon(item: ContentItem) {
  if (item.is_live) return <Radio className="w-3 h-3" />;
  if (item.source_type === 'user_photo' || item.source_type === 'flickr') return null;
  return <Play className="w-3 h-3" />;
}

export function HotspotInfoPanel({ hotspot, onClose }: Props) {
  const { data: content, isLoading } = useHotspotContent(hotspot.id);

  const hasContent = content && content.length > 0;

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 w-[32rem] max-h-[60vh] overflow-y-auto bg-white dark:bg-surface-dark rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
      <div className="sticky top-0 bg-white dark:bg-surface-dark border-b border-gray-100 dark:border-gray-700 px-5 py-3 flex items-center justify-between rounded-t-2xl">
        <div className="flex items-center gap-2 min-w-0">
          <span className={cn('w-2.5 h-2.5 rounded-full shrink-0', activityBg(hotspot.activity_score))} />
          <h2 className="font-bold text-base truncate">{hotspotName(hotspot)}</h2>
          <span className="text-xs text-gray-500 dark:text-gray-400 shrink-0">
            {hotspot.activity_score.toFixed(0)}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {hotspot.representative_thumbnail && (
          <img
            src={hotspot.representative_thumbnail}
            alt={hotspotName(hotspot)}
            className="w-full h-48 object-cover rounded-xl"
          />
        )}

        {hotspot.summary_text && (
          <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {hotspot.summary_text}
          </p>
        )}

        <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {hotspot.geo_center.lat.toFixed(2)}, {hotspot.geo_center.lng.toFixed(2)}</span>
          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {hotspot.media_count} media</span>
          {hotspot.live_stream_count > 0 && (
            <span className="flex items-center gap-1 text-red-500 font-medium"><Radio className="w-3 h-3" /> {hotspot.live_stream_count} live</span>
          )}
        </div>

        {hotspot.trending_hashtags && hotspot.trending_hashtags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {hotspot.trending_hashtags.map((t) => (
              <span key={t} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded-full">{t}</span>
            ))}
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            <Radio className="w-4 h-4 text-brand" />
            Content & Streams
            {hotspot.live_stream_count > 0 && (
              <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full animate-pulse">{hotspot.live_stream_count} LIVE</span>
            )}
          </h3>

          {isLoading && (
            <div className="flex items-center justify-center py-8 text-sm text-gray-400">
              <div className="w-5 h-5 border-2 border-brand border-t-transparent rounded-full animate-spin mr-2" />
              Loading content...
            </div>
          )}

          {!isLoading && hasContent && (
            <div className="grid grid-cols-2 gap-3">
              {content!.map((item) => (
                <a
                  key={item.id}
                  href={item.media_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-brand dark:hover:border-brand transition bg-gray-50 dark:bg-gray-800"
                >
                  {item.thumbnail_url ? (
                    <div className="relative">
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        className="w-full h-28 object-cover"
                      />
                      {item.is_live && (
                        <span className="absolute top-1.5 left-1.5 text-[10px] bg-red-500 text-white font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                          <Radio className="w-2.5 h-2.5" /> LIVE
                        </span>
                      )}
                      {!item.is_live && item.source_type !== 'user_photo' && item.source_type !== 'flickr' && item.source_type !== 'twitter' && item.source_type !== 'reddit' && (
                        <span className="absolute top-1.5 right-1.5 bg-black/60 text-white p-1 rounded">
                          <Play className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="h-28 flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-400">
                      {contentIcon(item) || <ExternalLink className="w-5 h-5" />}
                    </div>
                  )}
                  <div className="p-2.5 space-y-1">
                    <p className="text-xs font-medium text-gray-900 dark:text-gray-100 line-clamp-1 group-hover:text-brand transition">
                      {item.title}
                    </p>
                    {item.user && (
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        @{item.user.username}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                      <span className="flex items-center gap-0.5"><Eye className="w-2.5 h-2.5" />{item.view_count >= 1000 ? `${(item.view_count / 1000).toFixed(0)}k` : item.view_count}</span>
                      <span className="flex items-center gap-0.5"><ThumbsUp className="w-2.5 h-2.5" />{item.like_count >= 1000 ? `${(item.like_count / 1000).toFixed(0)}k` : item.like_count}</span>
                      <span className="flex items-center gap-0.5"><MessageCircle className="w-2.5 h-2.5" />{item.comment_count}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 capitalize">{item.source_type.replace('_', ' ')}</span>
                  </div>
                </a>
              ))}
            </div>
          )}

          {!isLoading && !hasContent && (
            <p className="text-sm text-gray-400 text-center py-6">No content available for this location.</p>
          )}
        </div>
      </div>
    </div>
  );
}
