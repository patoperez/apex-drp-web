"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useInView } from "framer-motion";

/**
 * StatCounter — an animated number counter for big stat displays.
 *
 * Counts from `from` to `to` when the element scrolls into view.
 * Uses JetBrains Mono for the number and supports an optional
 * green cell-selection outline. Respects prefers-reduced-motion.
 */
export function StatCounter({
  from = 0,
  to,
  duration = 2,
  prefix = "",
  suffix = "",
  label,
  showCellBorder = false,
  className = "",
  formatOptions,
}: {
  from?: number;
  to: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  label?: string;
  showCellBorder?: boolean;
  className?: string;
  formatOptions?: Intl.NumberFormatOptions;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(from);

  const formatter = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
    ...formatOptions,
  });

  useEffect(() => {
    if (!isInView) return;

    if (prefersReducedMotion) {
      setDisplayValue(to);
      return;
    }

    const startTime = performance.now();
    const durationMs = duration * 1000;

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease-out cubic for a satisfying deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }, [isInView, from, to, duration, prefersReducedMotion]);

  return (
    <div ref={ref} className={`text-center ${className}`}>
      <div
        className={`
          inline-block font-mono
          ${showCellBorder ? "border-2 border-brand-green px-4 py-2 rounded-sm" : ""}
        `}
      >
        <motion.span
          className="text-5xl md:text-7xl font-bold tracking-tight text-text-hi"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          {prefix}
          {formatter.format(displayValue)}
          {suffix}
        </motion.span>
      </div>
      {label && (
        <motion.p
          className="mt-3 text-sm text-text-lo font-body tracking-wide"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {label}
        </motion.p>
      )}
    </div>
  );
}
