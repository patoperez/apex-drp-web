"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridBackground, CellLabel } from "../excel-motifs";

/* ────────────────────────────────────────────────────────────
   Section 8 — Close / What changes by morning

   Short paragraph on the operational outcome of the case, plus the
   decisions it puts in front of the planners. CTAs: View on GitHub,
   Download the Excel model, Contact. Link back to home. Light theme.
   ──────────────────────────────────────────────────────────── */

const OUTCOMES = [
  {
    title: "Inputs you can trust",
    description: "Every order is parsed, validated, and reconciled before it ever reaches a calculation.",
  },
  {
    title: "Safety stock that holds",
    description: "Coverage set statistically at a 95% service level — not by gut, and defensible line by line.",
  },
  {
    title: "Decisions, not dashboards",
    description: "Each exception arrives with the action attached: consolidate, expedite, reconcile, reroute.",
  },
  {
    title: "Fairness under scarcity",
    description: "When supply falls short, every DC is cut by the same ratio — an allocation no one can dispute.",
  },
];

export function CloseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      ref={sectionRef}
      id="close"
      className="relative py-24 md:py-32 overflow-hidden"
      style={{ background: "var(--color-bg-light)" }}
    >
      <GridBackground variant="light" className="absolute inset-0" cellSize={56} />

      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 text-center">
        {/* ── Section intro ── */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <CellLabel label="H1" className="!text-text-lo mb-4 justify-center" />

          <h2 className="font-display text-3xl font-bold tracking-tight text-text-hi-light sm:text-4xl md:text-5xl">
            What changes by morning.
          </h2>
          <p className="mx-auto mt-6 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            The planners no longer open a spreadsheet of 1,105 raw rows.
            They open a short list of decisions: which trucks to consolidate,
            which dairy to expedite, which codes to reconcile, and exactly how
            to split what's scarce. The noise became a shortlist of things
            worth acting on — and every number on it traces back to a row
            that was made true.
          </p>
        </motion.div>

        {/* ── Skills grid ── */}
        <motion.div
          className="grid sm:grid-cols-2 gap-4 mb-16 text-left"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {OUTCOMES.map((outcome, i) => (
            <motion.div
              key={outcome.title}
              className="rounded-lg border border-[rgba(0,0,0,0.06)] bg-white p-5 shadow-sm"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
                delay: prefersReducedMotion ? 0 : i * 0.08,
              }}
            >
              <h3 className="font-display text-sm font-bold text-text-hi-light mb-1.5">
                {outcome.title}
              </h3>
              <p className="text-xs leading-relaxed text-text-lo">
                {outcome.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── CTAs ── */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <a
            href="https://github.com/patoperez/apex-drp-control-tower"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-text-hi-light px-6 py-3 text-sm font-semibold text-bg-light shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
          >
            <svg
              className="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            View on GitHub
          </a>

          <a
            href="https://github.com/patoperez/apex-drp-control-tower/raw/main/Apex_DRP_Model.xlsx"
            download
            className="inline-flex items-center gap-2 rounded-lg border-2 border-brand-green bg-white px-6 py-3 text-sm font-semibold text-brand-green shadow-sm hover:shadow-md hover:bg-brand-green hover:text-white transition-all duration-200 hover:-translate-y-0.5"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download Excel Model
          </a>
        </motion.div>

        {/* ── Back to portfolio ── */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <a
            href="https://perezfajardo.com"
            className="inline-flex items-center gap-1.5 text-sm font-mono text-text-lo hover:text-brand-green transition-colors duration-200"
          >
            <span>←</span>
            <span>Back to perezfajardo.com</span>
          </a>
        </motion.div>

        {/* ── Footer ── */}
        <div className="mt-20 pt-8 border-t border-[rgba(0,0,0,0.06)]">
          <p className="text-[11px] font-mono text-text-lo/50">
            Apex Consumer Goods is a fictional company created for this
            case study. All data is synthetic.
          </p>
        </div>
      </div>
    </section>
  );
}
