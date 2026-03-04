import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

/**
 * Gold shimmer skeleton for loading states
 * Creates smooth loading effect without layout shift
 */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-white/5 rounded-lg",
        className
      )}
    >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/10 to-transparent animate-[shimmer_2s_infinite]" />
    </div>
  );
}

/**
 * Profile skeleton
 */
export function ProfileSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="w-16 h-16 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  );
}

/**
 * Post card skeleton
 */
export function PostCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-white/10">
      <Skeleton className="w-full aspect-[4/5]" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

/**
 * Story ring skeleton
 */
export function StoryRingSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Skeleton className="w-16 h-16 rounded-full p-[2px]" />
      <Skeleton className="h-3 w-14" />
    </div>
  );
}

/**
 * Place card skeleton
 */
export function PlaceCardSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden border border-white/10">
      <Skeleton className="w-full h-48" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2 mt-3">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Dashboard stats skeleton
 */
export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="glass-card rounded-2xl p-4 space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-8 w-12" />
        </div>
      ))}
    </div>
  );
}

/**
 * Empty state component with luxurious message
 */
interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  title = "Tidak Ada Data",
  description = "Malam ini nampaknya tenang, coba cari di kota lain?",
  icon,
  action
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {/* Decorative icon */}
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-full" />
        <div className="relative w-24 h-24 rounded-full bg-white/5 border border-amber-500/30 flex items-center justify-center">
          {icon || (
            <svg 
              className="w-12 h-12 text-amber-500/50" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
              />
            </svg>
          )}
        </div>
      </div>
      
      {/* Title */}
      <h3 className="text-xl font-bold text-white mb-2">
        {title}
      </h3>
      
      {/* Description */}
      <p className="text-gray-400 max-w-sm mb-6">
        {description}
      </p>
      
      {/* Action */}
      {action && <div>{action}</div>}
    </div>
  );
}

/**
 * Loading spinner with gold theme
 */
export function GoldSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };
  
  return (
    <div className={cn("animate-spin", sizeClasses[size])}>
      <svg viewBox="0 0 24 24" fill="none" className="text-amber-500">
        <circle 
          className="opacity-25" 
          cx="12" 
          cy="12" 
          r="10" 
          stroke="currentColor" 
          strokeWidth="3" 
        />
        <path 
          className="opacity-75" 
          fill="currentColor" 
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" 
        />
      </svg>
    </div>
  );
}

/**
 * Full page loading state
 */
export function PageLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <GoldSpinner size="lg" />
        <p className="mt-4 text-gray-500 text-sm">Memuat...</p>
      </div>
    </div>
  );
}
