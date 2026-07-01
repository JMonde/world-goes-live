'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Activity } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase';
import { api } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.auth.login({ email, password }) as any;
      await supabase.auth.setSession({ access_token: res.token, refresh_token: res.refreshToken || '' });
      toast.success('Welcome back!');
      router.push('/');
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${location.origin}/auth/callback` } });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <Activity className="w-6 h-6 text-brand" />
          <span className="text-lg font-bold">World Layer</span>
        </div>
        <h1 className="text-xl font-bold text-center mb-6">Sign In</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand transition" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand transition" />
          <button disabled={loading} className="w-full bg-brand text-white py-2.5 rounded-xl font-medium hover:bg-brand-dark disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
          <div className="relative text-center"><span className="bg-white px-3 text-xs text-gray-400">or</span></div>
        </div>

        <button onClick={handleGoogle} className="w-full border border-gray-200 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
          Continue with Google
        </button>

        <p className="text-center text-sm text-gray-500 mt-6">
          No account? <Link href="/connect/signup" className="text-brand font-medium hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
