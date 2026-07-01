import type { Metadata } from 'next';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'World Activity Layer',
  description: 'See what is happening anywhere on Earth, right now.',
  openGraph: {
    title: 'World Activity Layer',
    description: 'Real-time map of live human activity across the globe.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-surface text-gray-900 antialiased dark:bg-surface-dark dark:text-gray-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
