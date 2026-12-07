import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Logo({ className, size = 'md' }: LogoProps) {
  // The video's mark: an ink tile with a heavy "A" at 56% of its size, corners at 27%
  const sizeMap = {
    sm: 'w-6 h-6 text-[13.5px]',
    md: 'w-8 h-8 text-[18px]',
    lg: 'w-10 h-10 text-[22px]',
    xl: 'w-12 h-12 text-[27px]',
  };

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[27%] bg-foreground text-background font-black tracking-[-0.02em] select-none",
        sizeMap[size],
        className
      )}
    >
      <span className="leading-none flex items-center justify-center h-full translate-y-[0.04em]">A</span>
    </div>
  );
}
