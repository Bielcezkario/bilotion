import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useIsDesktopPointer, useReducedMotionPref } from '../../hooks/useMediaQuery';

/* 1. Parallax */
interface ParallaxBoxProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

export function ParallaxBox({ children, speed = 0.32, className = '' }: ParallaxBoxProps) {
  const reduced = useReducedMotionPref();
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setOffsetY(Math.min(window.scrollY * speed, 90));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, [reduced, speed]);

  return (
    <div className={`overflow-hidden ${className}`}>
      <div
        style={{
          transform: reduced ? 'none' : `translate3d(0, ${offsetY}px, 0)`,
          willChange: reduced ? 'auto' : 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* 2. Text Reveal */
interface TextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'p';
  className?: string;
}

export function TextReveal({ text, as = 'h1', className = '' }: TextRevealProps) {
  const reduced = useReducedMotionPref();
  const Tag = as;

  if (reduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={`overflow-hidden ${className}`}>
      <motion.span
        key={text}
        className="inline-block"
        initial={{ y: '100%', opacity: 0.2 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {text}
      </motion.span>
    </Tag>
  );
}

/* 3. Magnetic Button (desktop pointer only; mobile falls back to CSS inset press) */
interface MagneticWrapperProps {
  children: React.ReactNode;
  maxOffset?: number;
  className?: string;
}

export function MagneticWrapper({ children, maxOffset = 12, className = '' }: MagneticWrapperProps) {
  const reduced = useReducedMotionPref();
  const isDesktop = useIsDesktopPointer();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  if (reduced || !isDesktop) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * maxOffset;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * maxOffset;
    x.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
    y.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={`inline-block ${className}`}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}

/* 4. Count Up (easeOutExpo 1.2s when entering viewport) */
interface CountUpProps {
  value: number;
  durationMs?: number;
  suffix?: string;
  className?: string;
}

export function CountUp({ value, durationMs = 1200, suffix = '', className = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduced = useReducedMotionPref();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduced || !inView) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setDisplay(Math.round(value * easeOutExpo(progress)));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs, inView, reduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display.toLocaleString('id-ID')}
      {suffix}
    </span>
  );
}

/* 5. Tilt Card (max ±8deg desktop hover) */
interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
}

export function TiltCard({ children, className = '' }: TiltCardProps) {
  const reduced = useReducedMotionPref();
  const isDesktop = useIsDesktopPointer();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-8, 8]), { stiffness: 220, damping: 24 });
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [8, -8]), { stiffness: 220, damping: 24 });

  if (reduced || !isDesktop) {
    return <div className={className}>{children}</div>;
  }

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        className={`h-full ${className}`}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        {children}
      </motion.div>
    </div>
  );
}
