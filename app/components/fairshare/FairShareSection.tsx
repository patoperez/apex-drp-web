"use client";

import { useRef, useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridBackground, CellLabel, StatCounter } from "../excel-motifs";

/* ────────────────────────────────────────────────────────────
   Section 6 — Decision Under Scarcity / Fair Share

   The jewel of the case study. Interactive visualization:
   scarce supply of one SKU split across DCs. A slider for
   "available supply" recomputes the proportional allocation
   to each DC live.
   ──────────────────────────────────────────────────────────── */

/* ── DC demand data for BOT-1019 (from CLAUDE.md) ── */
interface DCDemand {
  dc: string;
  demand: number;
}

const DC_DEMANDS: DCDemand[] = [
  { dc: "CDMX-01", demand: 1420 },
  { dc: "GDL-03", demand: 1080 },
  { dc: "MTY-02", demand: 950 },
  { dc: "PUE-05", demand: 870 },
  { dc: "TIJ-04", demand: 810 },
  { dc: "MER-06", demand: 760 },
  { dc: "QRO-07", demand: 680 },
  { dc: "CUN-08", demand: 590 },
  { dc: "LEO-09", demand: 520 },
  { dc: "CHI-10", demand: 480 },
  { dc: "HMO-11", demand: 390 },
  { dc: "VER-12", demand: 310 },
  { dc: "OAX-13", demand: 198 },
  { dc: "AGS-14", demand: 130 },
  { dc: "SLP-15", demand: 90 },
];

const TOTAL_DEMAND = DC_DEMANDS.reduce((s, d) => s + d.demand, 0); // 9,278
const DEFAULT_SUPPLY = 4509; // From CLAUDE.md worked example

export function FairShareSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const [supply, setSupply] = useState(DEFAULT_SUPPLY);

  // Coverage is capped at 1: extra supply never over-allocates a DC.
  const coverageRatio = Math.min(1, supply / TOTAL_DEMAND);
  // Display coverage: don't let it round up to 100.0% while supply is still
  // short (mirrors the per-bar flooring, keeps header/status consistent).
  const coveragePctDisplay =
    supply >= TOTAL_DEMAND ? 100 : Math.min(99.9, coverageRatio * 100);

  const allocations = useMemo(() => {
    // Total we can actually hand out — never more than total demand.
    const target = Math.min(supply, TOTAL_DEMAND);

    // Largest-remainder (Hamilton) apportionment. Floor every DC's exact
    // proportional share, then give the leftover whole units to the DCs with
    // the largest fractional remainders. This makes the integer allocations
    // sum EXACTLY to `target`, so each per-DC shortfall is real — never the
    // scatter of 1-unit rounding ghosts that plain round() produces near 100%.
    const exact = DC_DEMANDS.map((dc) => (dc.demand * target) / TOTAL_DEMAND);
    const alloc = exact.map((e) => Math.floor(e));
    let leftover = target - alloc.reduce((s, b) => s + b, 0); // whole units left

    const byRemainder = exact
      .map((e, i) => ({ i, frac: e - Math.floor(e) }))
      .sort((a, b) => b.frac - a.frac);

    for (let k = 0; k < byRemainder.length && leftover > 0; k++) {
      alloc[byRemainder[k].i] += 1;
      leftover -= 1;
    }

    return DC_DEMANDS.map((dc, i) => {
      const allocation = alloc[i]; // ≤ demand by construction
      const short = dc.demand - allocation; // always ≥ 0
      const fullyServed = allocation >= dc.demand;
      return {
        ...dc,
        allocation,
        short,
        fullyServed,
        fillPct: (allocation / dc.demand) * 100,
      };
    });
  }, [supply]);

  // Hamilton guarantees Σ allocations === min(supply, total demand), so this
  // is always ≥ 0 and reads exactly 0 at full coverage — never contradicting
  // the bars or the per-DC status.
  const totalAllocated = allocations.reduce((s, d) => s + d.allocation, 0);
  const unfulfilled = Math.max(0, TOTAL_DEMAND - totalAllocated);

  return (
    <section
      ref={sectionRef}
      id="fair-share"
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
          <CellLabel label="F1" className="mb-4" />

          <h2 className="font-display text-3xl font-bold tracking-tight text-text-hi sm:text-4xl md:text-5xl">
            When there isn't enough.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            Eight SKUs are in shortage. The model auto-detects them
            and asks the hard question: who gets what? The Fair Share
            algorithm distributes proportionally — no DC gets zero, no DC
            gets everything.
          </p>
        </motion.div>

        {/* ── Headline stat ── */}
        <motion.div
          className="mb-12 md:mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
        >
          <StatCounter
            to={22717}
            prefix="~"
            duration={2.5}
            label="units the network cannot fulfill"
            showCellBorder
          />
        </motion.div>

        {/* ── Interactive visualization ── */}
        <motion.div
          className="rounded-xl border border-[rgba(255,255,255,0.06)] overflow-hidden"
          style={{ backgroundColor: "rgba(22, 27, 34, 0.7)" }}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          {/* ── Header ── */}
          <div className="px-5 py-4 border-b border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)]">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-lo">
                  SKU
                </span>
                <span className="ml-2 font-mono text-sm font-semibold text-accent-cyan">
                  BOT-1019
                </span>
                <span className="ml-2 text-xs text-text-lo">
                  Agua Mineral 600ml
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono text-text-lo">
                <span>
                  Demand:{" "}
                  <span className="text-text-hi font-semibold">
                    {TOTAL_DEMAND.toLocaleString()}
                  </span>
                </span>
                <span>
                  Coverage:{" "}
                  <span
                    className="font-semibold"
                    style={{
                      color:
                        coverageRatio >= 1
                          ? "var(--color-sem-green)"
                          : coverageRatio >= 0.5
                            ? "var(--color-sem-amber)"
                            : "var(--color-sem-red)",
                    }}
                  >
                    {coveragePctDisplay.toFixed(1)}%
                  </span>
                </span>
              </div>
            </div>
          </div>

          {/* ── Supply slider ── */}
          <div className="px-5 py-5 border-b border-[rgba(255,255,255,0.06)]">
            <label
              htmlFor="supply-slider"
              className="block text-[10px] font-mono uppercase tracking-wider text-text-lo mb-3"
            >
              Available Supply
            </label>
            <div className="flex items-center gap-4">
              <input
                id="supply-slider"
                type="range"
                min={0}
                max={TOTAL_DEMAND}
                step={1}
                value={supply}
                onChange={(e) => setSupply(Number(e.target.value))}
                className="flex-1 h-1.5 rounded-full appearance-none bg-[rgba(255,255,255,0.08)] accent-accent-cyan cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-cyan [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(52,210,232,0.4)] [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-accent-cyan [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
                aria-label={`Available supply: ${supply.toLocaleString()} units`}
              />
              <span className="font-mono text-lg font-bold text-accent-cyan min-w-[80px] text-right tabular-nums">
                {supply.toLocaleString()}
              </span>
            </div>
            {supply !== DEFAULT_SUPPLY && (
              <button
                onClick={() => setSupply(DEFAULT_SUPPLY)}
                className="mt-2 text-[10px] font-mono text-text-lo hover:text-accent-cyan transition-colors"
              >
                Reset to actual (4,509)
              </button>
            )}
          </div>

          {/* ── DC allocation bars ── */}
          <div className="px-5 py-4">
            <div className="grid gap-2">
              {/* Column header — gives the status column meaning so a shortfall
                  reads as "Short: N", never a bare, artefact-looking "-1". */}
              <div className="grid grid-cols-[80px_1fr_60px_60px] sm:grid-cols-[90px_1fr_80px_80px] items-center gap-2 sm:gap-3 pb-1 border-b border-[rgba(255,255,255,0.06)]">
                <span className="text-[9px] font-mono uppercase tracking-wider text-text-lo/60">
                  DC
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider text-text-lo/60">
                  Coverage
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider text-text-lo/60 text-right">
                  Alloc
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider text-text-lo/60 text-right">
                  Short
                </span>
              </div>
              {allocations.map((dc, i) => (
                <div
                  key={dc.dc}
                  className="grid grid-cols-[80px_1fr_60px_60px] sm:grid-cols-[90px_1fr_80px_80px] items-center gap-2 sm:gap-3"
                >
                  {/* DC name */}
                  <span className="text-[11px] font-mono text-text-lo truncate">
                    {dc.dc}
                  </span>

                  {/* Bar */}
                  <div className="h-5 rounded-sm bg-[rgba(255,255,255,0.04)] overflow-hidden relative">
                    {/* Demand bar (full width = demand) */}
                    <div className="absolute inset-0 rounded-sm bg-[rgba(255,255,255,0.03)]" />
                    {/* Allocation bar */}
                    <motion.div
                      className="h-full rounded-sm"
                      style={{
                        backgroundColor: dc.fullyServed
                          ? "var(--color-sem-green)"
                          : dc.fillPct >= 50
                            ? "var(--color-accent-cyan)"
                            : "var(--color-sem-red)",
                        width: `${Math.min(dc.fillPct, 100)}%`,
                      }}
                      initial={false}
                      animate={{ width: `${Math.min(dc.fillPct, 100)}%` }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
                    />
                    {/* Fill % text inside bar — floor when short so it never
                        rounds up to 100% next to a non-zero deficit. */}
                    <span className="absolute inset-0 flex items-center px-2 text-[9px] font-mono font-bold text-white/70">
                      {dc.fillPct >= 10
                        ? `${dc.fullyServed ? 100 : Math.min(99, Math.floor(dc.fillPct))}%`
                        : ""}
                    </span>
                  </div>

                  {/* Allocation */}
                  <span className="text-[11px] font-mono text-text-hi text-right tabular-nums">
                    {dc.allocation.toLocaleString()}
                  </span>

                  {/* Status: fully served (✓) or a real, positive shortfall.
                      Hamilton apportionment guarantees this is never a rounding
                      ghost — the shortfalls sum exactly to total unfulfilled. */}
                  <span
                    className="text-[11px] font-mono text-right tabular-nums"
                    style={{
                      color: dc.fullyServed
                        ? "var(--color-sem-green)"
                        : "var(--color-sem-red)",
                    }}
                  >
                    {dc.fullyServed ? "✓" : dc.short.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Footer formula ── */}
          <div className="px-5 py-3 border-t border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)]">
            <code className="text-[11px] font-mono text-text-lo">
              Allocation = ROUND(DC_Demand × {coverageRatio.toFixed(3)}, 0)
              <span className="text-text-lo/40 ml-3">
                | Unfulfilled:{" "}
                <span
                  style={{
                    color:
                      unfulfilled === 0
                        ? "var(--color-sem-green)"
                        : "var(--color-sem-red)",
                  }}
                >
                  {unfulfilled.toLocaleString()} units
                </span>
              </span>
            </code>
          </div>
        </motion.div>

        {/* ── Post-viz insight ── */}
        <motion.p
          className="mt-8 text-sm text-text-lo leading-relaxed max-w-lg"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
        >
          Drag the slider to zero. Watch every DC lose supply fairly.
          Drag it past demand. Watch every DC get exactly what it asked
          for. The algorithm is proportional by design — the same
          coverage ratio applies everywhere. No favorites, no politics,
          just math.
        </motion.p>
      </div>
    </section>
  );
}
