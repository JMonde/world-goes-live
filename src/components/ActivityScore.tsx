'use client';

import { cn } from '@/lib/utils';

interface Props {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function ActivityScore({ score, size = 'md', showLabel = true }: Props) {
  const color = score >= 70 ? 'bg-red-500' : score >= 40 ? 'bg-yellow-500' : 'bg-green-500';
  const dims = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-10 h-10 text-sm';

  return (
    <div className="flex items-center gap-2">
      <div className={cn(dims, color, 'rounded-full flex items-center justify-center text-white font-bold')}>
        {score.toFixed(0)}
      </div>
      {showLabel && <span className="text-xs text-gray-500">activity</span>}
    </div>
  );
}
