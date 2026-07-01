'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Activity } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await api.auth.register({ email, username, password });
      toast.success('Account created! Sign in to continue.');
      router.push('/connect/login');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4">
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <Activity className="w-6 h-6 text-brand" />
          <span className="text-lg font-bold">World Layer</span>
        </div>
        <h1 className="text-xl font-bold text-center mb-6">Create Account</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand transition" />
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" required minLength={3}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand transition" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ chars)" type="password" required minLength={8}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm outline-none focus:border-brand transition" />
          <button disabled={loading} className="w-full bg-brand text-white py-2.5 rounded-xl font-medium hover:bg-brand-dark disabled:opacity-50">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account? <Link href="/connect/login" className="text-brand font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
