import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { name, lat, lng, radius_meters, alert_threshold } = await req.json();

    const { data, error } = await supabase.from('saved_locations').insert({
      user_id: session.user.id,
      name: name || 'Saved location',
      geo_point: `POINT(${lng} ${lat})`,
      radius_meters: radius_meters || 500,
      alert_threshold: alert_threshold || 50,
    }).select('id').single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ id: data.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
