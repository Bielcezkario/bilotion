import React, { useRef, useState } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useReducedMotionPref } from '../../hooks/useMediaQuery';

/* 6. Sticky Stack Section */
interface StickyStackSectionProps {
  topOffset?: number;
  className?: string;
  children: React.ReactNode;
}

export function StickyStackSection({
  topOffset = 76,
  className = '',
  children,
}: StickyStackSectionProps) {
  return (
    <section
      className={`sticky z-10 ${className}`}
      style={{ top: `${topOffset}px` }}
    >
      {children}
    </section>
  );
}

/* 9. Swipe to Dismiss (40% width threshold + spring return) */
interface SwipeToDismissProps {
  onDismiss: () => void;
  label?: string;
  children: React.ReactNode;
  className?: string;
}

export function SwipeToDismiss({
  onDismiss,
  label = 'Geser untuk hapus',
  children,
  className = '',
}: SwipeToDismissProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotionPref();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const width = ref.current?.offsetWidth ?? 280;
    if (Math.abs(info.offset.x) > width * 0.4) {
      onDismiss();
    }
  };

  return (
    <div ref={ref} className={`relative overflow-hidden rounded-xl ${className}`}>
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.45}
        onDragEnd={handleDragEnd}
        title={label}
        whileDrag={{ opacity: 0.72 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* 10. Pull to Refresh (touch pull with inset neomorphic ring) */
interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
}

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startYRef = useRef<number | null>(null);
  const threshold = 64;

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (window.scrollY > 0 || refreshing) return;
    startYRef.current = e.touches[0].clientY;
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (startYRef.current === null || refreshing) return;
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta > 0 && window.scrollY <= 0) {
      setPullDist(Math.min(92, delta * 0.55));
    }
  };

  const onTouchEnd = async () => {
    if (startYRef.current === null) return;
    const triggered = pullDist >= threshold;
    startYRef.current = null;
    if (triggered) {
      setRefreshing(true);
      setPullDist(52);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullDist(0);
      }
    } else {
      setPullDist(0);
    }
  };

  const showIndicator = pullDist > 8 || refreshing;

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div
        aria-live="polite"
        className="flex items-center justify-center overflow-hidden transition-[height] duration-150"
        style={{ height: showIndicator ? `${pullDist}px` : '0px' }}
      >
        <div className="neo-inset-sm flex h-10 w-10 items-center justify-center rounded-full">
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            style={{
              color: 'var(--accent)',
              transform: refreshing ? undefined : `rotate(${Math.round(pullDist * 4)}deg)`,
            }}
          />
          <span className="sr-only">
            {refreshing ? 'Memperbarui catatan...' : 'Tarik untuk memperbarui'}
          </span>
        </div>
      </div>
      {children}
    </div>
  );
}
