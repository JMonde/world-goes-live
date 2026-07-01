import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const supabase = await createServerSupabase();

    const { data: hotspot } = await supabase.from('hotspots').select('*').eq('id', id).single();
    if (!hotspot) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const { data: content } = await supabase
      .from('content_items')
      .select('*')
      .eq('is_approved', true)
      .eq('is_hidden', false)
      .order('view_count', { ascending: false })
      .limit(20);

    return NextResponse.json({ ...hotspot, top_content: content || [] });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
