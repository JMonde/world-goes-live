import { NextResponse } from 'next/server';
import { createServerSupabase, createAdminSupabase } from '@/lib/server-supabase';

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { data: user } = await supabase.from('users').select('role').eq('id', session.user.id).single();
    if (user?.role !== 'admin' && user?.role !== 'moderator') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { content_id, action, reason } = await req.json();
    const admin = createAdminSupabase();

    if (action === 'approve') {
      await admin.from('content_items').update({ is_approved: true }).eq('id', content_id);
    } else if (action === 'reject') {
      await admin.from('content_items').update({ is_approved: false, is_hidden: true }).eq('id', content_id);
    }

    await admin.from('moderation_queue').update({
      status: action === 'approve' ? 'approved' : 'rejected',
      moderator_id: session.user.id,
      ai_reason: reason || null,
      reviewed_at: new Date().toISOString(),
    }).eq('content_id', content_id);

    return NextResponse.json({ status: 'reviewed', content_id, action });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
