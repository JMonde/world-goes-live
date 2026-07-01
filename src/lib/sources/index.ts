import type { ContentItem } from '@/types';
import { searchYouTube } from './youtube';
import { searchReddit } from './reddit';
import { searchFlickr } from './flickr';
import { searchNews } from './news';

export interface SearchOptions {
  query: string;
  sources?: string[];
  maxPerSource?: number;
}

export interface SourceResult {
  source: string;
  items: ContentItem[];
  error?: string;
}

export async function searchAllSources(opts: SearchOptions): Promise<SourceResult[]> {
  const q = opts.query.trim();
  if (!q) return [];

  const sources = opts.sources || ['youtube', 'reddit', 'flickr', 'news'];
  const results: SourceResult[] = [];

  const tasks: Promise<void>[] = [];

  const max = opts.maxPerSource;

  if (sources.includes('youtube')) {
    tasks.push(
      searchYouTube(q, max).then(
        (items) => results.push({ source: 'youtube', items }),
        (err) => results.push({ source: 'youtube', items: [], error: String(err) })
      )
    );
  }

  if (sources.includes('reddit')) {
    tasks.push(
      searchReddit(q, max).then(
        (items) => results.push({ source: 'reddit', items }),
        (err) => results.push({ source: 'reddit', items: [], error: String(err) })
      )
    );
  }

  if (sources.includes('flickr')) {
    tasks.push(
      searchFlickr(q, max).then(
        (items) => results.push({ source: 'flickr', items }),
        (err) => results.push({ source: 'flickr', items: [], error: String(err) })
      )
    );
  }

  if (sources.includes('news')) {
    tasks.push(
      searchNews(q, max).then(
        (items) => results.push({ source: 'news', items }),
        (err) => results.push({ source: 'news', items: [], error: String(err) })
      )
    );
  }

  await Promise.allSettled(tasks);
  return results;
}

export async function searchAggregated(opts: SearchOptions): Promise<ContentItem[]> {
  const results = await searchAllSources(opts);
  const seen = new Set<string>();
  const all: ContentItem[] = [];

  for (const r of results) {
    for (const item of r.items) {
      const key = item.media_url || item.title;
      if (key && !seen.has(key)) {
        seen.add(key);
        all.push(item);
      }
    }
  }

  return all;
}
