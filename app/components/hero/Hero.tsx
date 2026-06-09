"use client";

import { useRef, useMemo } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { GridBackground } from "../excel-motifs";
import { DataStream } from "./DataStream";

/* ────────────────────────────────────────────────────────────
   Hero Section — "Signal in the Noise"
   
   Dark theme with flowing data rows in the background,
   some "failing" in red. The stream calms as the user scrolls.
   ──────────────────────────────────────────────────────────── */

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Track scroll progress through the hero section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // The stream opacity fades as user scrolls past the hero
  const streamOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  // The stream speed multiplier decelerates on scroll
  const streamSpeed = useTransform(scrollYProgress, [0, 0.5], [1, 0.1]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: "var(--color-bg-dark)" }}
    >
      {/* ── Grid background ── */}
      <GridBackground variant="dark" className="absolute inset-0" cellSize={56} />

      {/* ── Animated data stream background ── */}
      <motion.div
        className="absolute inset-0"
        style={{ opacity: prefersReducedMotion ? 0.15 : streamOpacity }}
        aria-hidden="true"
      >
        <DataStream
          scrollSpeed={streamSpeed}
          reducedMotion={!!prefersReducedMotion}
        />
      </motion.div>

      {/* ── Gradient overlays for depth & readability ── */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 40%, transparent 0%, var(--color-bg-dark) 100%),
            linear-gradient(to bottom, transparent 50%, var(--color-bg-dark) 100%)
          `,
        }}
      />

      {/* ── Content ── */}
      <div className="relative z-10 mx-auto max-w-4xl px-6 py-32 md:py-40 text-center">
        {/* Label chip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-4 py-1.5 text-xs font-mono tracking-widest uppercase text-text-lo backdrop-blur-sm">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-brand-green-bright"
              aria-hidden="true"
            />
            Supply Chain Analytics · Apex Consumer Goods
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="mt-8 font-display text-4xl font-bold leading-[1.1] tracking-tight text-text-hi sm:text-5xl md:text-6xl lg:text-7xl"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
        >
          <span className="font-mono text-accent-cyan">1,105</span> orders
          every night.{" "}
          <br className="hidden sm:block" />
          <span className="text-sem-red">Some of them lie.</span>
        </motion.h1>

        {/* Subtitle / concept line */}
        <motion.p
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-lo md:text-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
        >
          <span className="font-semibold text-text-hi">
            Signal in the Noise
          </span>{" "}
          — turning messy distribution data into decisions you can defend.
        </motion.p>

        {/* Subtle scroll indicator */}
        <motion.div
          className="mt-16 md:mt-20 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.4 }}
        >
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-text-lo">
            Scroll to explore
          </span>
          <motion.div
            className="h-8 w-[1px] bg-gradient-to-b from-text-lo/60 to-transparent"
            animate={
              prefersReducedMotion
                ? {}
                : { scaleY: [0.5, 1, 0.5], opacity: [0.3, 0.7, 0.3] }
            }
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
