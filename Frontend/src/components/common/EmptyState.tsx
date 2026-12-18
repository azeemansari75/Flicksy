import { Film } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'mx-auto flex max-w-lg flex-col items-center rounded-xl border border-[#2E2E2E] bg-[#1F1F1F] px-6 py-12 text-center',
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-[#B3B3B3]">
        {icon ?? <Film className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#B3B3B3]">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
