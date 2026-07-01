import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function GET() {
  try {
    const supabase = await createServerSupabase();

    const { data, error } = await supabase
      .from('hotspots')
      .select('*')
      .gt('expires_at', new Date().toISOString())
      .order('activity_score', { ascending: false })
      .limit(20);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data || []);
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
