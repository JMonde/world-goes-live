import { XMLParser } from 'fast-xml-parser';
import type { ContentItem } from '@/types';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
});

interface YouTubeEntry {
  title?: string;
  'yt:videoId'?: string;
  published?: string;
  updated?: string;
  'media:group'?: {
    'media:thumbnail'?: { '@_url'?: string } | { '@_url'?: string }[];
    'media:description'?: string;
    'media:content'?: { '@_url'?: string };
  };
  author?: { name?: string; uri?: string };
  'media:statistics'?: { '@_views'?: string };
}

export async function searchYouTube(query: string, max?: number): Promise<ContentItem[]> {
  const url = `https://www.youtube.com/feeds/videos.xml?q=${encodeURIComponent(query)}`;

  let text: string;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    text = await res.text();
  } catch {
    return [];
  }

  let data: any;
  try {
    data = parser.parse(text);
  } catch {
    return [];
  }

  const feed = data?.feed;
  if (!feed) return [];
  const entries: YouTubeEntry[] = feed.entry
    ? Array.isArray(feed.entry) ? feed.entry : [feed.entry]
    : [];

  const sliced = max ? entries.slice(0, max) : entries;
  return sliced.map((e, i) => {
    const videoId = e['yt:videoId'] || '';
    const thumb = e['media:group']?.['media:thumbnail'];
    const thumbUrl = Array.isArray(thumb) ? thumb[0]?.['@_url'] : thumb?.['@_url'];
    const desc = e['media:group']?.['media:description'] || '';
    const views = e['media:group']?.['media:content']?.['@_url'] || '';

    return {
      id: `yt-${videoId || i}`,
      source_type: 'youtube',
      external_id: videoId || null,
      user_id: null,
      user: e.author?.name ? { id: '', username: e.author.name, avatar_url: null } : undefined,
      title: e.title || 'Untitled',
      description: desc || '',
      media_url: videoId ? `https://www.youtube.com/watch?v=${videoId}` : '',
      thumbnail_url: thumbUrl || null,
      geolocation: { lat: 0, lng: 0 },
      geo_confidence: 0,
      location_name: null,
      timestamp: e.published || new Date().toISOString(),
      is_live: false,
      duration_seconds: null,
      view_count: 0,
      like_count: 0,
      comment_count: 0,
      mood_score: null,
      is_approved: true,
    };
  });
}
