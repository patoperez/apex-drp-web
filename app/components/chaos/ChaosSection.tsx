"use client";

import { useRef, useState, useMemo } from "react";
import { motion, useInView } from "framer-motion";
import { GridBackground } from "../excel-motifs";
import { CellLabel } from "../excel-motifs";
import { ProblemCell } from "./ProblemCell";
import {
  DIRTY_DATA,
  COLUMN_HEADERS,
  TOTAL_PROBLEM_COUNT,
  type ColumnKey,
} from "./dirtyData";

/* ────────────────────────────────────────────────────────────
   Section 2 — The Problem / The Chaos

   An interactive dirty-data table where the reader discovers
   problems by hovering/tapping highlighted cells. Dark theme.
   ──────────────────────────────────────────────────────────── */

export function ChaosSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const [discoveredCount, setDiscoveredCount] = useState(0);
  const [discoveredCells, setDiscoveredCells] = useState<Set<string>>(
    new Set()
  );

  // Track which problem cells the user has discovered
  const handleCellDiscover = (rowId: string, colKey: string) => {
    const key = `${rowId}:${colKey}`;
    setDiscoveredCells((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      setDiscoveredCount(next.size);
      return next;
    });
  };

  // All problem cells for the progress tracker
  const allProblemKeys = useMemo(() => {
    const keys: string[] = [];
    for (const row of DIRTY_DATA) {
      for (const colKey of Object.keys(row.problems)) {
        keys.push(`${row.id}:${colKey}`);
      }
    }
    return keys;
  }, []);

  return (
    <section
      ref={sectionRef}
      id="chaos"
      className="relative py-24 md:py-32 overflow-hidden"
      style={{ background: "var(--color-bg-dark)" }}
    >
      <GridBackground variant="dark" className="absolute inset-0" cellSize={56} />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* ── Section intro ── */}
        <motion.div
          className="mb-12 md:mb-16 max-w-2xl"
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
        >
          {/* Cell-reference label */}
          <CellLabel label="B2" className="mb-4" />

          <h2 className="font-display text-3xl font-bold tracking-tight text-text-hi sm:text-4xl md:text-5xl">
            This is what the data{" "}
            <span className="italic text-sem-red">actually</span> looks like.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            Every night, 1,105 in-transit orders flow out of SAP. The extract
            arrives dirty — two date formats in one column, the same status
            spelled three ways, phantom SKU codes, missing weights, impossible
            quantities. Hover over the{" "}
            <span className="text-sem-red font-medium">highlighted cells</span>{" "}
            to discover what's hiding in plain sight.
          </p>
        </motion.div>

        {/* ── Discovery progress ── */}
        <motion.div
          className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono uppercase tracking-wider text-text-lo">
              Problems found
            </span>
            <span className="font-mono text-lg font-bold text-accent-cyan">
              {discoveredCount}
            </span>
            <span className="text-xs text-text-lo/50">/</span>
            <span className="font-mono text-lg text-text-lo/50">
              {TOTAL_PROBLEM_COUNT}
            </span>
          </div>

          {/* Progress bar */}
          <div className="flex-1 max-w-xs h-1 rounded-full bg-[rgba(255,255,255,0.06)] overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: "var(--color-accent-cyan)" }}
              initial={{ width: 0 }}
              animate={{
                width: `${(discoveredCount / TOTAL_PROBLEM_COUNT) * 100}%`,
              }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>

          {discoveredCount === TOTAL_PROBLEM_COUNT && (
            <motion.span
              className="text-xs font-mono text-sem-green"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              ✓ All found
            </motion.span>
          )}
        </motion.div>

        {/* ── The table ── */}
        <motion.div
          ref={tableRef}
          className="rounded-xl border border-[rgba(255,255,255,0.06)] overflow-hidden shadow-2xl"
          style={{ backgroundColor: "rgba(22, 27, 34, 0.7)" }}
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* Table header bar — evokes the Excel formula bar area */}
          <div className="flex items-center gap-3 px-4 py-2.5 border-b border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)]">
            <span className="text-[10px] font-mono font-bold text-brand-green-bright italic">
              fx
            </span>
            <div className="h-3 w-px bg-[rgba(255,255,255,0.08)]" />
            <span className="text-[11px] font-mono text-text-lo/60 truncate">
              =QUERY(SAP_Extract, &quot;SELECT * WHERE SAP_Status = &apos;In
              Transit&apos;&quot;)
            </span>
          </div>

          {/* Horizontally scrollable table */}
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr>
                  {/* Row number column */}
                  <th className="w-10 px-2 py-2.5 text-right text-[10px] font-mono text-text-lo/40 border-b border-[rgba(255,255,255,0.06)]">
                    #
                  </th>
                  {COLUMN_HEADERS.map((col) => (
                    <ProblemCell
                      key={col.key}
                      value={col.label}
                      isHeader
                    />
                  ))}
                </tr>
              </thead>
              <tbody>
                {DIRTY_DATA.map((row, rowIdx) => (
                  <tr
                    key={row.id}
                    className="transition-colors duration-150 hover:bg-[rgba(255,255,255,0.02)]"
                  >
                    {/* Row number */}
                    <td className="w-10 px-2 py-2.5 text-right text-[10px] font-mono text-text-lo/30 border-b border-[rgba(255,255,255,0.03)] select-none">
                      {rowIdx + 1}
                    </td>
                    {COLUMN_HEADERS.map((col) => {
                      const problem = row.problems[col.key];
                      return (
                        <ProblemCell
                          key={col.key}
                          value={row[col.key as ColumnKey]}
                          problem={problem}
                          onDiscover={
                            problem
                              ? () => handleCellDiscover(row.id, col.key)
                              : undefined
                          }
                        />
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table footer — row count */}
          <div className="flex items-center justify-between px-4 py-2 border-t border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)]">
            <span className="text-[10px] font-mono text-text-lo/40">
              Showing 10 of 1,105 rows
            </span>
            <span className="text-[10px] font-mono text-text-lo/40">
              Source: SAP_Transit_Extract_2026-06
            </span>
          </div>
        </motion.div>

        {/* ── Post-table insight ── */}
        <motion.p
          className="mt-8 text-sm text-text-lo leading-relaxed max-w-lg"
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          This is 10 rows. The real extract has{" "}
          <span className="font-mono text-text-hi">1,105</span> — including{" "}
          <span className="font-mono text-text-hi">12</span> orphan codes that
          match no product on file. Every one of these problems — mixed dates,
          orphans, nulls, inconsistent text — compounds across the full
          dataset. Every decision downstream inherits these errors, so the
          cleaning isn't optional. It's the foundation.
        </motion.p>
      </div>
    </section>
  );
}
