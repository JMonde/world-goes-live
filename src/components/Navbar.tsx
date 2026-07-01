'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, Compass, Upload, User, Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function Navbar() {
  const { user, loading, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <nav className="absolute top-0 left-0 right-0 z-20 bg-white/80 dark:bg-surface-dark/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 h-14 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 font-bold text-lg text-gray-900 dark:text-gray-100">
        <Activity className="w-5 h-5 text-brand" />
        <span>World Layer</span>
      </Link>

      <div className="flex items-center gap-1">
        <Link href="/explore" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition text-gray-700 dark:text-gray-300">
          <Compass className="w-5 h-5" />
        </Link>
        {user ? (
          <>
            <Link href="/creator" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition text-gray-700 dark:text-gray-300">
              <Upload className="w-5 h-5" />
            </Link>
            <Link href="/profile" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition text-gray-700 dark:text-gray-300">
              <User className="w-5 h-5" />
            </Link>
            <button onClick={signOut} className="text-sm text-gray-500 dark:text-gray-400 ml-2 hover:text-gray-700 dark:hover:text-gray-200">
              Logout
            </button>
          </>
        ) : (
          !loading && (
            <Link href="/connect/login" className="text-sm bg-brand text-white px-4 py-1.5 rounded-full hover:bg-brand-dark">
              Sign In
            </Link>
          )
        )}
        {mounted && (
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition text-gray-700 dark:text-gray-300 ml-1"
            aria-label="Toggle dark mode"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        )}
      </div>
    </nav>
  );
}
