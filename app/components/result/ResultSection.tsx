"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridBackground, CellLabel, StatCounter } from "../excel-motifs";

/* ────────────────────────────────────────────────────────────
   Section 7 — The Result

   The finished dashboard presented beautifully.
   A "from this to this" contrast. Light theme.
   ──────────────────────────────────────────────────────────── */

const RESULT_STATS = [
  { value: 1105, label: "Orders analyzed nightly", prefix: "" },
  { value: 469, label: "Exception flags surfaced", prefix: "" },
  { value: 8, label: "SKU shortages auto-detected", prefix: "" },
  { value: 15, label: "DCs allocated fairly", prefix: "" },
];

const DASHBOARD_FEATURES = [
  {
    title: "Exception Summary",
    description: "All four detector outputs in one view — filterable by type, severity, and DC.",
    icon: "📊",
  },
  {
    title: "Fair Share Allocator",
    description: "Live allocation table for every SKU in shortage, with coverage ratios and deficit tracking.",
    icon: "⚖️",
  },
  {
    title: "Transit Monitor",
    description: "Ghost shipment tracker with days-in-transit aging and escalation flags.",
    icon: "🚚",
  },
  {
    title: "Load Optimizer",
    description: "Fill-rate analysis across all active shipments, with consolidation suggestions.",
    icon: "📦",
  },
];

export function ResultSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      ref={sectionRef}
      id="result"
      className="relative py-24 md:py-32 overflow-hidden"
      style={{ background: "var(--color-bg-light)" }}
    >
      <GridBackground variant="light" className="absolute inset-0" cellSize={56} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        {/* ── Section intro ── */}
        <motion.div
          className="mb-16 md:mb-20 max-w-2xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <CellLabel label="G1" className="!text-text-lo mb-4" />

          <h2 className="font-display text-3xl font-bold tracking-tight text-text-hi-light sm:text-4xl md:text-5xl">
            From noise to signal.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            The messy extract became a decision-ready dashboard. Every
            number is defensible. Every exception is explained. Every
            allocation is fair.
          </p>
        </motion.div>

        {/* ── Stats grid ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16 md:mb-20">
          {RESULT_STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="text-center"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.5,
                delay: prefersReducedMotion ? 0 : i * 0.1,
              }}
            >
              <StatCounter
                to={stat.value}
                prefix={stat.prefix}
                duration={2}
                label={stat.label}
                className="[&_span]:!text-3xl [&_span]:md:!text-4xl [&_span]:!text-text-hi-light"
              />
            </motion.div>
          ))}
        </div>

        {/* ── "From this → to this" contrast ── */}
        <motion.div
          className="mb-16 md:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Before */}
            <div className="rounded-xl border border-[rgba(0,0,0,0.06)] bg-white p-6 shadow-sm">
              <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-sem-red mb-3">
                Before
              </span>
              <div className="space-y-2.5">
                {[
                  "Two date formats mixed in one column",
                  "12 orphan SKUs — ignored or manually patched",
                  "No visibility into truck fill rates",
                  "Ghost shipments distorting inventory counts",
                  "Shortage allocation by gut feel",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2">
                    <span className="text-sem-red text-xs mt-0.5 shrink-0">✕</span>
                    <span className="text-sm text-text-lo leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* After */}
            <div className="rounded-xl border-2 border-brand-green/20 bg-white p-6 shadow-sm">
              <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest text-sem-green mb-3">
                After
              </span>
              <div className="space-y-2.5">
                {[
                  "Standardized ISO dates — one format, zero ambiguity",
                  "Orphan codes quarantined for SAP capture review",
                  "361 inefficient loads flagged automatically",
                  "51 ghost shipments surfaced for follow-up",
                  "Fair Share proportional allocation — math, not politics",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2">
                    <span className="text-sem-green text-xs mt-0.5 shrink-0">✓</span>
                    <span className="text-sm text-text-hi-light leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Dashboard features ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <h3 className="font-display text-lg font-semibold text-text-hi-light mb-6 flex items-center gap-3">
            <span className="text-[10px] font-mono text-brand-green font-bold uppercase tracking-widest">
              The Dashboard
            </span>
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {DASHBOARD_FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                className="rounded-lg border border-[rgba(0,0,0,0.06)] bg-white p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.4,
                  delay: prefersReducedMotion ? 0 : i * 0.08,
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-base" aria-hidden="true">
                    {feature.icon}
                  </span>
                  <h4 className="font-display text-sm font-bold text-text-hi-light">
                    {feature.title}
                  </h4>
                </div>
                <p className="text-xs leading-relaxed text-text-lo">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
