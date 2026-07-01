'use client';

import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { User, MapPin, Bell, Settings } from 'lucide-react';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, loading, signOut } = useAuth();

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!user) {
    return (
      <div className="min-h-screen bg-surface">
        <Navbar />
        <div className="max-w-md mx-auto pt-32 text-center">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">Profile</h1>
          <p className="text-gray-500 mb-6">Sign in to view your profile.</p>
          <Link href="/connect/login" className="bg-brand text-white px-6 py-2 rounded-full">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 pt-20 pb-12">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center">
              <User className="w-8 h-8 text-brand" />
            </div>
            <div>
              <h1 className="text-xl font-bold">{user.display_name || user.username}</h1>
              <p className="text-sm text-gray-500">@{user.username}</p>
            </div>
          </div>
          {user.bio && <p className="text-sm text-gray-600 mb-4">{user.bio}</p>}
          <button onClick={signOut} className="text-sm text-red-500 hover:text-red-700">Sign Out</button>
        </div>

        <div className="grid gap-3">
          {[
            { icon: MapPin, label: 'Saved Locations', href: '#' },
            { icon: Bell, label: 'Notifications', href: '#' },
            { icon: Settings, label: 'Settings', href: '#' },
          ].map(({ icon: Icon, label, href }) => (
            <Link key={label} href={href} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center gap-3 hover:shadow-md transition">
              <Icon className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
