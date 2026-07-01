import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 });

    const supabase = await createServerSupabase();
    const { data } = await supabase.from('users').select('*').eq('id', userId).single();

    if (!data) return NextResponse.json({ error: 'User not found' }, { status: 404 });
    return NextResponse.json({ user: data });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
