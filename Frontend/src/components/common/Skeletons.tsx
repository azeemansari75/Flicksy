import { cn } from '../../utils/cn';

interface SkeletonProps {
  className?: string;
}

export function HeroBannerSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="relative flex min-h-[70vh] w-full items-end overflow-hidden border-b border-[#2E2E2E] bg-[#141414] sm:min-h-[76vh] lg:min-h-[82vh]"
    >
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#1F1F1F] via-[#181818] to-[#141414]" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-14 pt-28 sm:px-6 lg:px-10 lg:pb-20">
        <div className="max-w-2xl space-y-4">
          <div className="h-6 w-28 animate-pulse rounded-full bg-[#2A2A2A]" />
          <div className="h-12 w-3/4 animate-pulse rounded-lg bg-[#2A2A2A] sm:h-16" />
          <div className="flex gap-3">
            <div className="h-5 w-16 animate-pulse rounded bg-[#2A2A2A]" />
            <div className="h-5 w-16 animate-pulse rounded bg-[#2A2A2A]" />
            <div className="h-5 w-24 animate-pulse rounded bg-[#2A2A2A]" />
          </div>
          <div className="space-y-2 pt-1">
            <div className="h-4 w-full animate-pulse rounded bg-[#2A2A2A]" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-[#2A2A2A]" />
          </div>
          <div className="flex gap-3 pt-3">
            <div className="h-11 w-36 animate-pulse rounded-md bg-[#2A2A2A]" />
            <div className="h-11 w-32 animate-pulse rounded-md bg-[#1F1F1F]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function MovieCardSkeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'w-36 shrink-0 sm:w-44 md:w-48 lg:w-52',
        className,
      )}
    >
      <div className="aspect-[2/3] w-full animate-pulse rounded-lg border border-[#2E2E2E] bg-[#1F1F1F]" />
      <div className="mt-2.5 space-y-1.5 px-0.5">
        <div className="h-4 w-4/5 animate-pulse rounded bg-[#1F1F1F]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-[#1F1F1F]" />
      </div>
    </div>
  );
}

export function MovieRowSkeleton({ cardCount = 7 }: { cardCount?: number }) {
  return (
    <div aria-hidden="true" className="space-y-3 py-2">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="h-6 w-48 animate-pulse rounded bg-[#1F1F1F]" />
      </div>
      <div className="mx-auto flex max-w-7xl gap-3 overflow-hidden px-4 sm:gap-4 sm:px-6 lg:px-10">
        {Array.from({ length: cardCount }, (_, index) => (
          <MovieCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
