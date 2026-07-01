import { NextResponse } from 'next/server';
import { createServerSupabase, createAdminSupabase } from '@/lib/server-supabase';
import { z } from 'zod';

const schema = z.object({
  s3_key: z.string(),
  title: z.string().optional().default(''),
  description: z.string().optional().default(''),
  lat: z.number(),
  lng: z.number(),
  source_type: z.enum(['user_photo', 'user_video']),
  is_live: z.boolean().optional().default(false),
});

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = schema.parse(await req.json());
    const admin = createAdminSupabase();

    const { data, error } = await admin.from('content_items').insert({
      user_id: session.user.id,
      source_type: body.source_type,
      title: body.title,
      description: body.description,
      media_url: `s3://${body.s3_key}`,
      geolocation: `POINT(${body.lng} ${body.lat})`,
      geo_confidence: 1.0,
      is_live: body.is_live,
      is_approved: false,
    }).select('id').single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ content_id: data.id, status: 'pending_moderation' }, { status: 201 });
  } catch (err: any) {
    if (err instanceof z.ZodError) return NextResponse.json({ error: 'Validation failed', details: err.errors }, { status: 400 });
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
