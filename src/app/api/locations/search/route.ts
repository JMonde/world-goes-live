import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');
    if (!q || q.length < 2) return NextResponse.json({ results: [] });

    const supabase = await createServerSupabase();

    const { data } = await supabase
      .from('hotspots')
      .select('id, summary_text, location_name, trending_hashtags')
      .textSearch('summary_text', q, { type: 'websearch' })
      .limit(10);

    const results = (data || []).map((h: any) => ({
      id: h.id,
      name: h.location_name || h.summary_text?.slice(0, 60) || 'Unknown location',
    }));

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
