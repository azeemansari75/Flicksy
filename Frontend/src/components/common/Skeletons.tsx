import { cn } from '../../utils/cn';

interface SkeletonProps {
  className?: string;
}

export function HeroBannerSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto w-full max-w-[1440px] px-4 pt-3 sm:px-7 sm:pt-4 lg:px-10"
    >
      <div className="relative flex h-[420px] w-full items-end overflow-hidden rounded-xl bg-[#0D0D0D] sm:h-[490px] lg:h-[530px]">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#1A1A1A] via-[#111111] to-[#0A0A0A]" />
        <div className="relative z-10 w-full px-6 pb-8 sm:px-10 sm:pb-10 lg:px-12 lg:pb-11">
          <div className="max-w-xl space-y-3">
            <div className="h-10 w-3/4 animate-pulse rounded-lg bg-[#262626] sm:h-12" />
            <div className="space-y-2 pt-1">
              <div className="h-4 w-full animate-pulse rounded bg-[#222222]" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-[#222222]" />
            </div>
            <div className="flex gap-3 pt-3">
              <div className="h-10 w-32 animate-pulse rounded-md bg-[#2A2A2A]" />
              <div className="h-10 w-28 animate-pulse rounded-md bg-[#1D1D1D]" />
            </div>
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
        'w-[45%] shrink-0 sm:w-[31%] md:w-[23.5%] lg:w-[calc((100%-64px)/5)] xl:w-[calc((100%-80px)/5)]',
        className,
      )}
    >
      <div className="aspect-[2/3] w-full animate-pulse rounded-lg bg-[#161616]" />
    </div>
  );
}

export function MovieRowSkeleton({ cardCount = 5 }: { cardCount?: number }) {
  return (
    <div
      aria-hidden="true"
      className="mx-auto mt-6 w-full max-w-[1440px] px-4 sm:mt-7 sm:px-7 lg:px-10"
    >
      <div className="flex gap-4 overflow-hidden lg:gap-5">
        {Array.from({ length: cardCount }, (_, index) => (
          <MovieCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
