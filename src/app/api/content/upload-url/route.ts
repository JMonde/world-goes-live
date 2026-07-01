import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/server-supabase';

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { content_type } = await req.json();
    const ext = content_type?.includes('video') ? 'mp4' : 'jpg';
    const key = `uploads/${session.user.id}/${Date.now()}.${ext}`;

    // Generate signed S3 URL (simplified — replace with real S3 presign)
    const url = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

    return NextResponse.json({ url, key });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
