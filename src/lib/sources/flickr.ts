import type { ContentItem } from '@/types';

interface FlickrItem {
  title: string;
  link: string;
  media: { m: string };
  description: string;
  published: string;
  author: string;
  tags: string;
}

export async function searchFlickr(query: string, max?: number): Promise<ContentItem[]> {
  const url = `https://api.flickr.com/services/feeds/photos_public.gne?tags=${encodeURIComponent(query)}&format=json&nojsoncallback=1&per_page=10`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const json = await res.json();
    const items: FlickrItem[] = json?.items || [];
    const sliced = max ? items.slice(0, max) : items;
    return sliced.map((item, i) => {
      const authorMatch = item.author?.match(/nobody@flickr\.com \("?(.+?)"?\)/);
      return {
        id: `fl-${i}-${Date.now()}`,
        source_type: 'flickr',
        external_id: null,
        user_id: null,
        user: authorMatch ? { id: '', username: authorMatch[1], avatar_url: null } : undefined,
        title: item.title || 'Untitled',
        description: item.description?.replace(/<[^>]+>/g, '').slice(0, 300) || '',
        media_url: item.link || '',
        thumbnail_url: item.media?.m || null,
        geolocation: { lat: 0, lng: 0 },
        geo_confidence: 0,
        location_name: item.tags?.split(' ').slice(0, 3).join(', ') || null,
        timestamp: item.published || new Date().toISOString(),
        is_live: false,
        duration_seconds: null,
        view_count: 0,
        like_count: 0,
        comment_count: 0,
        mood_score: null,
        is_approved: true,
      };
    });
  } catch {
    return [];
  }
}
