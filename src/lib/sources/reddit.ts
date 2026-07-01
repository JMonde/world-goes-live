import type { ContentItem } from '@/types';

interface RedditChild {
  data: {
    id: string;
    title: string;
    selftext?: string;
    url: string;
    thumbnail: string;
    permalink: string;
    created_utc: number;
    score: number;
    num_comments: number;
    author: string;
    subreddit: string;
    domain?: string;
  };
}

export async function searchReddit(query: string, max?: number): Promise<ContentItem[]> {
  const url = `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&sort=new&limit=10&t=week`;

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'WorldLayer/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const children: RedditChild[] = json?.data?.children || [];
    const sliced = max ? children.slice(0, max) : children;
    return sliced.map((c) => {
      const d = c.data;
      const isImage = /\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(d.url);
      const isVideo = d.domain === 'youtube.com' || d.domain === 'youtu.be' || d.domain === 'v.redd.it';
      const sourceType = isImage ? 'user_photo' : isVideo ? 'user_video' : 'reddit';
      const thumb = d.thumbnail && !d.thumbnail.startsWith('http')
        ? `https://www.reddit.com${d.permalink}.jpg`
        : d.thumbnail;
      return {
        id: `rd-${d.id}`,
        source_type: sourceType as ContentItem['source_type'],
        external_id: d.id,
        user_id: null,
        user: d.author ? { id: '', username: `u/${d.author}`, avatar_url: null } : undefined,
        title: d.title || 'Untitled',
        description: d.selftext?.slice(0, 300) || '',
        media_url: `https://www.reddit.com${d.permalink}`,
        thumbnail_url: thumb && thumb !== 'self' && thumb !== 'default' && thumb !== 'nsfw' ? thumb : null,
        geolocation: { lat: 0, lng: 0 },
        geo_confidence: 0,
        location_name: `r/${d.subreddit}`,
        timestamp: new Date(d.created_utc * 1000).toISOString(),
        is_live: false,
        duration_seconds: null,
        view_count: 0,
        like_count: d.score || 0,
        comment_count: d.num_comments || 0,
        mood_score: null,
        is_approved: true,
      };
    });
  } catch {
    return [];
  }
}
