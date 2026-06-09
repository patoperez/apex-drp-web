"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { GridBackground, CellLabel } from "../excel-motifs";
import { PipelineStage } from "./PipelineStage";

/* ────────────────────────────────────────────────────────────
   Section 3 — The Approach / Four Stages

   An animated pipeline diagram that draws itself on scroll:
   Raw Data → Cleaning → Analysis → Decision.
   Emphasizes METHOD, not tools. Dark → light transition.
   ──────────────────────────────────────────────────────────── */

const STAGES = [
  {
    id: "ingest",
    number: "01",
    title: "Ingest",
    subtitle: "Raw data lands",
    description:
      "1,105 in-transit orders pulled nightly from SAP. Three plants, 15 distribution centers, 100 SKUs across 5 categories. The data arrives as-is — messy, inconsistent, and full of silent errors.",
    formula: "=IMPORTDATA(SAP_Extract)",
    cells: ["Order_ID", "SKU", "Dispatch_Date", "Weight_kg", "SAP_Status"],
    color: "var(--color-sem-red)",
    colorClass: "text-sem-red",
    bgGlow: "rgba(229, 72, 77, 0.06)",
  },
  {
    id: "clean",
    number: "02",
    title: "Clean",
    subtitle: "Find & fix the lies",
    description:
      "Normalize the two date formats to ISO. Quarantine orphan SKU codes that match no master entry. Impute missing weights from historical averages. Flag negatives, zeros, and nulls. The invisible work that makes everything downstream trustworthy.",
    formula: '=IF(ISBLANK(Weight_kg), AVERAGE(Hist_Weight), Weight_kg)',
    cells: ["Date_Std", "SKU_Valid", "Weight_Clean", "Qty_Abs", "Flag"],
    color: "var(--color-sem-amber)",
    colorClass: "text-sem-amber",
    bgGlow: "rgba(245, 165, 36, 0.06)",
  },
  {
    id: "analyze",
    number: "03",
    title: "Analyze",
    subtitle: "Detect what matters",
    description:
      "Four exception detectors run in parallel: inefficient loads (truck < 75% full), FEFO-risk dairy orders, ghost shipments stuck in transit, and orphan codes with no master match. Statistical safety stock at 95% service level (Z = 1.65).",
    formula: "=IF(MAX(Peso/24000, Pallets/33) < 0.75, \"Ineficiente\", \"OK\")",
    cells: ["Exception_Type", "Threshold", "Count", "Severity", "Action"],
    color: "var(--color-accent-cyan)",
    colorClass: "text-accent-cyan",
    bgGlow: "rgba(52, 210, 232, 0.06)",
  },
  {
    id: "decide",
    number: "04",
    title: "Decide",
    subtitle: "Allocate with fairness",
    description:
      "When supply falls short, the Fair Share algorithm distributes proportionally across all 15 DCs — no DC gets zero, no DC gets everything. The dashboard presents actionable decisions, not just data.",
    formula: "=ROUND(DC_Demand * Coverage_Ratio, 0)",
    cells: ["DC", "Demand", "Coverage", "Allocation", "Δ_Units"],
    color: "var(--color-sem-green)",
    colorClass: "text-sem-green",
    bgGlow: "rgba(48, 164, 108, 0.06)",
  },
];

export function ApproachSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Background transition from dark to light
  const bgOpacity = useTransform(scrollYProgress, [0.3, 0.7], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="approach"
      className="relative py-24 md:py-32 overflow-hidden"
    >
      {/* ── Dark base ── */}
      <div
        className="absolute inset-0"
        style={{ background: "var(--color-bg-dark)" }}
      />

      {/* ── Light overlay that fades in on scroll ── */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: "var(--color-bg-light)",
          opacity: prefersReducedMotion ? 0.5 : bgOpacity,
        }}
      />

      {/* ── Grid background ── */}
      <GridBackground variant="dark" className="absolute inset-0" cellSize={56} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        {/* ── Section intro ── */}
        <motion.div
          className="mb-16 md:mb-24 max-w-2xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <CellLabel label="C1" className="mb-4" />

          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            <span className="text-text-hi">Four stages. </span>
            <span className="text-text-lo">One pipeline.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            Every night, the same four stages run in the same order. Each one
            is built to surface truth and discard noise — and no step is
            optional, because the next one inherits whatever the last one
            missed.
          </p>
        </motion.div>

        {/* ── Pipeline ── */}
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-6 md:left-8 top-0 bottom-0 w-px" aria-hidden="true">
            <motion.div
              className="w-full h-full origin-top"
              style={{
                background:
                  "linear-gradient(to bottom, var(--color-sem-red), var(--color-sem-amber), var(--color-accent-cyan), var(--color-sem-green))",
                opacity: 0.2,
              }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{
                duration: prefersReducedMotion ? 0 : 1.5,
                ease: "easeOut",
              }}
            />
          </div>

          {/* Stages */}
          <div className="space-y-12 md:space-y-16">
            {STAGES.map((stage, index) => (
              <PipelineStage
                key={stage.id}
                stage={stage}
                index={index}
                totalStages={STAGES.length}
                scrollProgress={scrollYProgress}
              />
            ))}
          </div>
        </div>

        {/* ── Post-pipeline insight ── */}
        <motion.div
          className="mt-16 md:mt-24 max-w-lg"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-sm leading-relaxed text-text-lo">
            By the time an order reaches the fourth stage, it has been
            parsed, validated, weighed, and stress-tested against every
            other order competing for the same truck. Nothing reaches a{" "}
            <span className="font-mono text-brand-green-bright font-medium">
              decision
            </span>{" "}
            until it has earned the right to be trusted.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
