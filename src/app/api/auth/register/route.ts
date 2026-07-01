import { NextResponse } from 'next/server';
import { createServerSupabase, createAdminSupabase } from '@/lib/server-supabase';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(50),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());
    const supabase = await createServerSupabase();
    const admin = createAdminSupabase();

    const { data: authUser, error: signUpError } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
    });
    if (signUpError) return NextResponse.json({ error: signUpError.message }, { status: 400 });

    const { error: insertError } = await admin.from('users').insert({
      id: authUser.user!.id,
      email: body.email,
      username: body.username,
      display_name: body.username,
    });
    if (insertError) return NextResponse.json({ error: insertError.message }, { status: 500 });

    return NextResponse.json({ user: { id: authUser.user!.id, email: body.email, username: body.username } }, { status: 201 });
  } catch (err: any) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: 'Validation failed', details: err.errors }, { status: 400 });
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
