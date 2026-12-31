import React from 'react';

interface NeoSkeletonProps {
  className?: string;
}

export function NeoSkeleton({ className = 'h-4 w-full' }: NeoSkeletonProps) {
  return <div aria-hidden="true" className={`neo-skeleton rounded-lg ${className}`} />;
}

export function EditorSkeleton() {
  return (
    <div role="status" aria-live="polite" className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <span className="sr-only">Memuat halaman catatan...</span>
      <NeoSkeleton className="h-36 w-full rounded-2xl" />
      <NeoSkeleton className="h-10 w-2/3" />
      <div className="space-y-3">
        <NeoSkeleton className="h-4 w-full" />
        <NeoSkeleton className="h-4 w-11/12" />
        <NeoSkeleton className="h-4 w-4/5" />
      </div>
      <NeoSkeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}

interface CoverBannerProps {
  tone: 'indigo' | 'slate' | 'emerald' | 'amber';
  className?: string;
  children?: React.ReactNode;
}

const TONE_MAP: Record<CoverBannerProps['tone'], string> = {
  indigo: 'linear-gradient(135deg, rgba(79, 70, 229, 0.22), rgba(79, 70, 229, 0.05))',
  slate: 'linear-gradient(135deg, rgba(71, 85, 105, 0.24), rgba(71, 85, 105, 0.05))',
  emerald: 'linear-gradient(135deg, rgba(4, 120, 87, 0.22), rgba(4, 120, 87, 0.05))',
  amber: 'linear-gradient(135deg, rgba(180, 83, 9, 0.2), rgba(180, 83, 9, 0.05))',
};

export function CoverGradient({ tone, className = '', children }: CoverBannerProps) {
  return (
    <div className={className} style={{ background: TONE_MAP[tone] }}>
      {children}
    </div>
  );
}
