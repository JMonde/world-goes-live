import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const radius = parseInt(searchParams.get('radius') || '5000');

    if (isNaN(lat) || isNaN(lng)) return NextResponse.json({ error: 'lat and lng required' }, { status: 400 });

    const supabase = await createServerSupabase();

    const { data, error } = await supabase.rpc('nearby_hotspots', {
      lat, lng, radius_meters: radius,
    });

    if (error) {
      // Fallback: return recent hotspots
      const { data: fallback } = await supabase
        .from('hotspots')
        .select('*')
        .gt('expires_at', new Date().toISOString())
        .order('activity_score', { ascending: false })
        .limit(20);
      return NextResponse.json(fallback || []);
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
