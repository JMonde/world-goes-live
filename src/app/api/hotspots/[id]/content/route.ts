import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';
import { searchAggregated } from '@/lib/sources';
import type { ContentItem } from '@/types';

function hotspotName(id: string): string {
  const parts = id.replace('hotspot-', '').split('-');
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const supabase = await createServerSupabase();

    const { data, error } = await supabase
      .from('hotspot_content')
      .select('content_items(*)')
      .eq('hotspot_id', id)
      .order('relevance_score', { ascending: false })
      .range(from, to);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const items: ContentItem[] = data?.map((h: any) => h.content_items).filter(Boolean) || [];

    const name = hotspotName(id);
    const realItems = await searchAggregated({ query: name, maxPerSource: 5 });

    const seen = new Set(items.map((i) => i.id));
    for (const item of realItems) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        items.push(item);
      }
    }

    items.sort((a, b) => (b.is_live ? 1 : 0) - (a.is_live ? 1 : 0) || b.view_count - a.view_count);

    return NextResponse.json(items.slice(0, limit));
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
