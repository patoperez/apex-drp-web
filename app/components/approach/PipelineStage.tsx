"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";

/* ────────────────────────────────────────────────────────────
   PipelineStage — a single stage in the approach pipeline.

   Each stage shows:
   - A numbered marker on the vertical line
   - Title + subtitle + description
   - A row of "cells" that fill in as the stage enters view
   - A mini formula bar showing the transformation
   ──────────────────────────────────────────────────────────── */

interface StageData {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  formula: string;
  cells: string[];
  color: string;
  colorClass: string;
  bgGlow: string;
}

export function PipelineStage({
  stage,
  index,
  totalStages,
}: {
  stage: StageData;
  index: number;
  totalStages: number;
  scrollProgress: MotionValue<number>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const staggerDelay = prefersReducedMotion ? 0 : index * 0.1;

  return (
    <motion.div
      ref={stageRef}
      className="relative pl-14 md:pl-20"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: staggerDelay }}
    >
      {/* ── Stage marker on the vertical line ── */}
      <motion.div
        className="absolute left-3 md:left-5 w-6 h-6 md:w-7 md:h-7 rounded-full border-2 flex items-center justify-center"
        style={{
          borderColor: stage.color,
          backgroundColor: "var(--color-bg-dark)",
        }}
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 20,
          delay: staggerDelay,
        }}
      >
        <span
          className="text-[9px] md:text-[10px] font-mono font-bold"
          style={{ color: stage.color }}
        >
          {stage.number}
        </span>
      </motion.div>

      {/* ── Stage card ── */}
      <div
        className="rounded-xl border p-5 md:p-7 transition-colors duration-500"
        style={{
          borderColor: `color-mix(in srgb, ${stage.color} 15%, transparent)`,
          backgroundColor: stage.bgGlow,
        }}
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-3">
          <h3
            className="font-display text-xl md:text-2xl font-bold tracking-tight"
            style={{ color: stage.color }}
          >
            {stage.title}
          </h3>
          <span className="text-sm text-text-lo">{stage.subtitle}</span>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed text-text-lo/90 mb-5 max-w-xl">
          {stage.description}
        </p>

        {/* ── Cells row — fill in sequentially ── */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {stage.cells.map((cell, cellIndex) => (
            <motion.span
              key={cell}
              className="inline-flex items-center rounded border px-2.5 py-1 text-[11px] font-mono font-medium tracking-wide"
              style={{
                borderColor: `color-mix(in srgb, ${stage.color} 25%, transparent)`,
                color: stage.color,
                backgroundColor: `color-mix(in srgb, ${stage.color} 8%, transparent)`,
              }}
              initial={{ opacity: 0, scale: 0.8, y: 8 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.35,
                delay: prefersReducedMotion
                  ? 0
                  : staggerDelay + 0.2 + cellIndex * 0.08,
                ease: "easeOut",
              }}
            >
              {cell}
            </motion.span>
          ))}
        </div>

        {/* ── Mini formula bar ── */}
        <motion.div
          className="flex items-center gap-2 rounded-md border px-3 py-1.5"
          style={{
            borderColor: "rgba(255, 255, 255, 0.06)",
            backgroundColor: "rgba(14, 18, 23, 0.5)",
          }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{
            duration: 0.5,
            delay: prefersReducedMotion
              ? 0
              : staggerDelay + 0.5,
          }}
        >
          <span
            className="text-[9px] font-mono font-bold italic shrink-0"
            style={{ color: stage.color }}
          >
            fx
          </span>
          <div
            className="h-3 w-px shrink-0"
            style={{ backgroundColor: "rgba(255,255,255,0.08)" }}
          />
          <code className="text-[11px] font-mono text-text-lo overflow-x-auto whitespace-nowrap block">
            {stage.formula}
          </code>
        </motion.div>
      </div>
    </motion.div>
  );
}
