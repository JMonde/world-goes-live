import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const supabase = await createServerSupabase();

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const { data: user } = await supabase.from('users').select('*').eq('id', data.user.id).single();

    return NextResponse.json({
      token: data.session.access_token,
      refreshToken: data.session.refresh_token,
      user,
    });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
