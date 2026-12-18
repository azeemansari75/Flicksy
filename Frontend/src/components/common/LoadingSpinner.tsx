import { cn } from '../../utils/cn';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'h-5 w-5 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-12 w-12 border-4',
};

export function LoadingSpinner({
  label = 'Loading content...',
  size = 'md',
  fullScreen = false,
  className,
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 text-[#B3B3B3]',
        fullScreen ? 'min-h-[60vh] w-full' : 'py-10',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block animate-spin rounded-full border-[#2E2E2E] border-t-[#E50914]',
          SIZE_CLASSES[size],
        )}
      />
      {label ? <span className="text-sm font-medium tracking-wide">{label}</span> : null}
    </div>
  );
}
