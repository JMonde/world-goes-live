import { createBrowserClient } from '@supabase/ssr';
import { isMockMode, getMockClient } from './mock';

export function createClient() {
  if (isMockMode()) return getMockClient() as any;
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
