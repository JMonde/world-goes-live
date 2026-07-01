'use client';

import { Navbar } from '@/components/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, BarChart3, TrendingUp, Zap } from 'lucide-react';
import Link from 'next/link';

export default function CreatorPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-surface">
        <Navbar />
        <div className="max-w-md mx-auto pt-32 text-center">
          <h1 className="text-xl font-bold mb-4">Creator Dashboard</h1>
          <p className="text-gray-500 mb-6">Sign in to access creator tools.</p>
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
      <main className="max-w-4xl mx-auto px-4 pt-20 pb-12">
        <div className="flex items-center gap-3 mb-8">
          <Upload className="w-6 h-6 text-brand" />
          <h1 className="text-2xl font-bold">Creator Dashboard</h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { icon: BarChart3, label: 'Total Views', value: '12,430' },
            { icon: TrendingUp, label: 'Activity Score', value: '87' },
            { icon: Upload, label: 'Uploads', value: '24' },
            { icon: Zap, label: 'Engagement', value: '3.2K' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <stat.icon className="w-5 h-5 text-brand mb-2" />
              <div className="text-xl font-bold">{stat.value}</div>
              <div className="text-xs text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
          <h2 className="text-lg font-semibold mb-2">Upload Content</h2>
          <p className="text-sm text-gray-500 mb-4">Share a photo or start a livestream to appear on the map.</p>
          <div className="flex gap-3">
            <button className="bg-brand text-white px-5 py-2 rounded-full text-sm hover:bg-brand-dark">
              Upload Photo
            </button>
            <button className="bg-red-500 text-white px-5 py-2 rounded-full text-sm hover:bg-red-600">
              Go Live
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold mb-2">Recent Activity</h2>
          <p className="text-sm text-gray-500">Your recent uploads and stream stats will appear here.</p>
        </div>
      </main>
    </div>
  );
}
