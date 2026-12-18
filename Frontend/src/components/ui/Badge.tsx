import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'red' | 'outline';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider',
        variant === 'red' && 'bg-[#E50914] text-white',
        variant === 'default' && 'bg-white/10 text-white',
        variant === 'outline' && 'border border-[#2E2E2E] text-[#B3B3B3]',
        className,
      )}
    >
      {children}
    </span>
  );
}
