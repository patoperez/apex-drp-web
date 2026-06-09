"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridBackground, CellLabel, FormulaBar, StatCounter } from "../excel-motifs";

/* ────────────────────────────────────────────────────────────
   Section 5 — The Intelligence / Four Detectors

   A real Excel formula types out and resolves; a counter animates
   0→361. The four exception flags as interactive cards
   (flip/expand on hover/tap) showing threshold + business
   rationale + mini example. Semantic colors.
   ──────────────────────────────────────────────────────────── */

interface DetectorData {
  id: string;
  title: string;
  count: number;
  countLabel: string;
  threshold: string;
  formula: string;
  rationale: string;
  example: string;
  color: string;
  colorClass: string;
  icon: string;
}

const DETECTORS: DetectorData[] = [
  {
    id: "inefficient",
    title: "Inefficient Loads",
    count: 361,
    countLabel: "trucks below 75% fill",
    threshold: "Truck fill rate < 75% (24,000 kg or 33 pallets, whichever fills first)",
    formula: '=IF(MAX(Peso/24000, Pallets/33) < 0.75, "Ineficiente", "OK")',
    rationale:
      "Every truck that leaves a plant half-empty is wasted freight cost. At 361 out of 1,105, nearly a third of all shipments are burning money. The detector flags these so logistics can consolidate.",
    example:
      "SO-50182: 8,200 kg on a 24,000 kg truck → 34% fill rate. The shipment could carry 3× more. Flagged as inefficient.",
    color: "var(--color-sem-red)",
    colorClass: "text-sem-red",
    icon: "🚛",
  },
  {
    id: "fefo",
    title: "FEFO Risk",
    count: 45,
    countLabel: "dairy orders at risk",
    threshold: "Dairy product with < 70% shelf life remaining at estimated arrival",
    formula: '=IF(AND(Cat="Dairy", Shelf_Pct<0.70), "FEFO Risk", "OK")',
    rationale:
      "Retail partners reject dairy with insufficient shelf life. A product that arrives too close to expiry is refused at the DC — becoming waste instead of revenue. Early detection lets the team reroute or expedite before the clock runs out.",
    example:
      "SO-51008 (LAC-1016, Yoghurt Bebible) to CD-MOR: ~13 days In Transit on a short-shelf-life dairy line. Flagged for priority routing before the DC can refuse it.",
    color: "var(--color-sem-amber)",
    colorClass: "text-sem-amber",
    icon: "🧊",
  },
  {
    id: "ghost",
    title: "Ghost Shipments",
    count: 51,
    countLabel: 'orders stuck "In Transit"',
    threshold: 'SAP_Status = "In Transit" for > 5 consecutive days',
    formula: '=IF(AND(SAP_Status="In Transit", Days_Transit>5), "Ghost", "OK")',
    rationale:
      "A shipment that's been in transit for over 5 days is either lost, delivered but not scanned, or stuck at a checkpoint. These ghost orders distort inventory calculations — the system thinks supply is coming, but it never arrives.",
    example:
      "SO-50431 to CD-VER: 9 days In Transit, no arrival scan. The destination DC is planning for inventory that may never show up.",
    color: "var(--color-sem-amber)",
    colorClass: "text-sem-amber",
    icon: "👻",
  },
  {
    id: "orphan",
    title: "Orphan Orders",
    count: 12,
    countLabel: "SKUs not in master",
    threshold: "SKU code has no match in the product master catalog",
    formula: '=IF(ISNA(VLOOKUP(SKU, Master, 1, 0)), "Orphan", "OK")',
    rationale:
      "An order referencing a nonexistent product can't be allocated, weighed, or costed. As Lesson 02 showed, these XXX- codes are SAP capture errors — but they still represent demand someone tried to place. The detector quarantines them for reconciliation, never silently dropping them.",
    example:
      "XXX-8415 to CD-TOL: no match in master and no weight on file. Quarantined for SAP capture review, not auto-excluded.",
    color: "var(--color-sem-red)",
    colorClass: "text-sem-red",
    icon: "🔍",
  },
];

export function DetectorsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      ref={sectionRef}
      id="detectors"
      className="relative py-24 md:py-32 overflow-hidden"
      style={{ background: "var(--color-bg-dark)" }}
    >
      <GridBackground variant="dark" className="absolute inset-0" cellSize={56} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        {/* ── Section intro ── */}
        <motion.div
          className="mb-12 md:mb-16 max-w-2xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <CellLabel label="E1" className="mb-4" />

          <h2 className="font-display text-3xl font-bold tracking-tight text-text-hi sm:text-4xl md:text-5xl">
            Four detectors.{" "}
            <span className="text-text-lo">Zero false comfort.</span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            The cleaned data feeds four parallel exception detectors. Each
            one surfaces a specific risk that the raw data hides. Together,
            they caught{" "}
            <span className="font-mono text-accent-cyan font-semibold">
              469
            </span>{" "}
            actionable flags across 1,105 orders.
          </p>
        </motion.div>

        {/* ── Formula bar demo ── */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <FormulaBar
            formula='=IF(MAX(Peso/24000, Pallets/33) < 0.75, "Ineficiente", "OK")'
            resolvedValue="Ineficiente → 361 flags"
            className="max-w-2xl"
          />
        </motion.div>

        {/* ── Detector cards ──
            items-start: each card sizes to its own content so expanding one
            never stretches its grid-row neighbour to match (which previously
            made an unexpanded card grow in sync). Expansion state is per-card. */}
        <div className="grid gap-5 sm:grid-cols-2 items-start">
          {DETECTORS.map((detector, i) => (
            <DetectorCard
              key={detector.id}
              detector={detector}
              index={i}
              reducedMotion={!!prefersReducedMotion}
            />
          ))}
        </div>

        {/* ── Total stat ── */}
        <motion.div
          className="mt-16 flex justify-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center">
            <StatCounter
              to={469}
              duration={2.5}
              label="total exception flags across 1,105 orders"
              showCellBorder
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Detector Card ── */

function DetectorCard({
  detector,
  index,
  reducedMotion,
}: {
  detector: DetectorData;
  index: number;
  reducedMotion: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      className="group rounded-xl border overflow-hidden cursor-pointer"
      style={{
        borderColor: `color-mix(in srgb, ${detector.color} 20%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${detector.color} 4%, var(--color-bg-dark-2))`,
      }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: reducedMotion ? 0 : 0.5,
        delay: reducedMotion ? 0 : index * 0.1,
      }}
      onClick={() => setIsExpanded((p) => !p)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setIsExpanded((p) => !p);
        }
      }}
      tabIndex={0}
      role="button"
      aria-expanded={isExpanded}
      layout
    >
      {/* Card header — always visible */}
      <div className="p-5 md:p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden="true">
              {detector.icon}
            </span>
            <h3
              className="font-display text-base md:text-lg font-bold tracking-tight"
              style={{ color: detector.color }}
            >
              {detector.title}
            </h3>
          </div>
          {/* Expand indicator */}
          <motion.span
            className="text-text-lo text-xs mt-1"
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            aria-hidden="true"
          >
            ▾
          </motion.span>
        </div>

        {/* Count */}
        <div className="flex items-baseline gap-2 mb-2">
          <span
            className="font-mono text-3xl md:text-4xl font-bold tracking-tight"
            style={{ color: detector.color }}
          >
            {detector.count}
          </span>
          <span className="text-xs text-text-lo">{detector.countLabel}</span>
        </div>

        {/* Threshold */}
        <p className="text-xs font-mono text-text-lo/70 leading-relaxed">
          {detector.threshold}
        </p>
      </div>

      {/* Expanded details */}
      <motion.div
        className="overflow-hidden"
        initial={false}
        animate={{ height: isExpanded ? "auto" : 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.3, ease: "easeInOut" }}
      >
        <div className="px-5 pb-5 md:px-6 md:pb-6 space-y-4 border-t border-[rgba(255,255,255,0.04)] pt-4">
          {/* Formula */}
          <div>
            <span className="block text-[9px] font-mono uppercase tracking-widest text-text-lo mb-1">
              Formula
            </span>
            <code
              className="block text-[11px] font-mono leading-relaxed px-3 py-2 rounded-md bg-[rgba(0,0,0,0.2)] border border-[rgba(255,255,255,0.04)]"
              style={{ color: detector.color }}
            >
              {detector.formula}
            </code>
          </div>

          {/* Rationale */}
          <div>
            <span className="block text-[9px] font-mono uppercase tracking-widest text-text-lo mb-1">
              Business rationale
            </span>
            <p className="text-xs leading-[1.7] text-text-hi/80">
              {detector.rationale}
            </p>
          </div>

          {/* Example */}
          <div>
            <span className="block text-[9px] font-mono uppercase tracking-widest text-text-lo mb-1">
              Example
            </span>
            <p className="text-xs leading-[1.7] text-text-lo italic">
              {detector.example}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
