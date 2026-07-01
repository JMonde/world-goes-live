import { XMLParser } from 'fast-xml-parser';
import type { ContentItem } from '@/types';

const parser = new XMLParser({ ignoreAttributes: false });

interface NewsEntry {
  title?: string;
  link?: string;
  pubDate?: string;
  source?: string;
  'media:content'?: { '@_url'?: string };
  'media:thumbnail'?: { '@_url'?: string };
}

export async function searchNews(query: string, max?: number): Promise<ContentItem[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;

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

  const items: NewsEntry[] = data?.rss?.channel?.item
    ? Array.isArray(data.rss.channel.item) ? data.rss.channel.item : [data.rss.channel.item]
    : [];

  const sliced = max ? items.slice(0, max) : items.slice(0, 10);
  return sliced.map((item, i) => ({
    id: `news-${i}-${Date.now()}`,
    source_type: 'twitter' as ContentItem['source_type'],
    external_id: null,
    user_id: null,
    user: item.source ? { id: '', username: item.source, avatar_url: null } : undefined,
    title: item.title || 'Untitled',
    description: item.title || '',
    media_url: item.link || '',
    thumbnail_url: item['media:content']?.['@_url'] || item['media:thumbnail']?.['@_url'] || null,
    geolocation: { lat: 0, lng: 0 },
    geo_confidence: 0,
    location_name: null,
    timestamp: item.pubDate || new Date().toISOString(),
    is_live: false,
    duration_seconds: null,
    view_count: 0,
    like_count: 0,
    comment_count: 0,
    mood_score: null,
    is_approved: true,
  }));
}
