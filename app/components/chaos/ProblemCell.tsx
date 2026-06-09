"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import type { CellProblem } from "./dirtyData";

/**
 * ProblemCell — a table cell that has a discoverable problem.
 *
 * On hover (desktop) or tap (mobile), reveals a tooltip explaining
 * the data quality issue. The tooltip is rendered through a portal to
 * document.body so it escapes the table's horizontal-scroll container
 * (overflow clipping) and the cell's `whitespace-nowrap` (which would
 * otherwise force the body text onto one long, overflowing line). Its
 * position is computed from the cell rect: clamped inside the viewport
 * horizontally, and flipped above/below depending on available space so
 * it never covers the rows beneath it.
 */

const PROBLEM_COLORS: Record<string, string> = {
  orphan_code: "var(--color-sem-red)",
  negative_qty: "var(--color-sem-red)",
  zero_qty: "var(--color-sem-red)",
  null_weight: "var(--color-sem-red)",
  mixed_date: "var(--color-sem-amber)",
  status_case: "var(--color-sem-amber)",
  text_format: "var(--color-sem-amber)",
  fefo_risk: "var(--color-sem-amber)",
};

const PROBLEM_ICONS: Record<string, string> = {
  orphan_code: "👻",
  negative_qty: "📉",
  zero_qty: "🚫",
  null_weight: "⚖️",
  mixed_date: "📅",
  status_case: "🔠",
  text_format: "✏️",
  fefo_risk: "⏰",
};

interface TooltipPos {
  left: number;
  width: number;
  arrowLeft: number;
  placement: "above" | "below";
  top?: number;
  bottom?: number;
}

export function ProblemCell({
  value,
  problem,
  isHeader,
  onDiscover,
}: {
  value: string;
  problem?: CellProblem;
  isHeader?: boolean;
  onDiscover?: () => void;
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [discovered, setDiscovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<TooltipPos | null>(null);
  const cellRef = useRef<HTMLTableCellElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Portals need the DOM; only render after mount.
  useEffect(() => setMounted(true), []);

  // Compute a viewport-clamped, edge-flipped position from the cell rect.
  const updatePosition = useCallback(() => {
    const cell = cellRef.current;
    if (!cell || typeof window === "undefined") return;
    const rect = cell.getBoundingClientRect();
    const margin = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(300, vw - margin * 2);

    // Center on the cell, then clamp so it never clips off either edge.
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, vw - width - margin));

    // Prefer above the cell (keeps it off the rows below); flip below only
    // when there isn't enough headroom near the top of the viewport.
    const spaceAbove = rect.top;
    const spaceBelow = vh - rect.bottom;
    const placement: "above" | "below" =
      spaceAbove >= 160 || spaceAbove >= spaceBelow ? "above" : "below";

    const arrowLeft = Math.max(
      14,
      Math.min(rect.left + rect.width / 2 - left, width - 14)
    );

    setPos({
      left,
      width,
      arrowLeft,
      placement,
      top: placement === "below" ? rect.bottom + margin : undefined,
      bottom: placement === "above" ? vh - rect.top + margin : undefined,
    });
  }, []);

  const open = useCallback(() => {
    updatePosition();
    setShowTooltip(true);
    if (!discovered && onDiscover) {
      setDiscovered(true);
      onDiscover();
    }
  }, [discovered, onDiscover, updatePosition]);

  const toggle = useCallback(() => {
    if (!showTooltip) {
      open();
    } else {
      setShowTooltip(false);
    }
  }, [showTooltip, open]);

  // Keep the tooltip anchored while open (page or table scroll, resize).
  useEffect(() => {
    if (!showTooltip) return;
    updatePosition();
    const handler = () => updatePosition();
    window.addEventListener("scroll", handler, true);
    window.addEventListener("resize", handler);
    return () => {
      window.removeEventListener("scroll", handler, true);
      window.removeEventListener("resize", handler);
    };
  }, [showTooltip, updatePosition]);

  // Close tooltip when clicking/touching outside
  useEffect(() => {
    if (!showTooltip) return;

    function handleOutside(e: MouseEvent | TouchEvent) {
      if (
        cellRef.current &&
        !cellRef.current.contains(e.target as Node) &&
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node)
      ) {
        setShowTooltip(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [showTooltip]);

  // Close on Escape
  useEffect(() => {
    if (!showTooltip) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowTooltip(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [showTooltip]);

  if (isHeader) {
    return (
      <th className="px-3 py-2.5 text-left text-[10px] font-mono font-semibold uppercase tracking-wider text-text-lo whitespace-nowrap border-b border-[rgba(255,255,255,0.06)]">
        {value}
      </th>
    );
  }

  if (!problem) {
    return (
      <td className="px-3 py-2.5 text-sm font-mono text-text-hi/70 whitespace-nowrap border-b border-[rgba(255,255,255,0.03)]">
        {value || <span className="text-text-lo/30">—</span>}
      </td>
    );
  }

  const color = PROBLEM_COLORS[problem.type] || "var(--color-sem-red)";
  const icon = PROBLEM_ICONS[problem.type] || "⚠️";

  return (
    <td
      ref={cellRef}
      className="relative px-3 py-2.5 whitespace-nowrap border-b border-[rgba(255,255,255,0.03)] cursor-pointer group"
      onMouseEnter={open}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
      tabIndex={0}
      role="button"
      aria-expanded={showTooltip}
      aria-label={`Problem cell: ${value || "empty"}. Tap to learn more.`}
    >
      {/* Cell value with problem styling */}
      <span
        className="text-sm font-mono relative inline-flex items-center gap-1.5"
        style={{ color }}
      >
        {value ? (
          // whitespace-pre preserves the double spaces some descriptions carry,
          // so the "hidden double space" problem is actually visible.
          <span className="whitespace-pre">{value}</span>
        ) : (
          <span className="italic text-xs opacity-60">NULL</span>
        )}
        {/* Subtle pulsing indicator */}
        <span
          className="inline-block w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
      </span>

      {/* Problem cell bottom border glow */}
      <span
        className="absolute bottom-0 left-0 right-0 h-px opacity-40"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />

      {/* Tooltip — portaled to <body> so it can't be clipped by the table's
          horizontal scroll container or collide with neighbouring rows. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {showTooltip && pos && (
              <motion.div
                ref={tooltipRef}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  position: "fixed",
                  left: pos.left,
                  top: pos.top,
                  bottom: pos.bottom,
                  width: pos.width,
                }}
                className="z-[100] pointer-events-none"
              >
                <div
                  className="relative rounded-lg border px-4 py-3 shadow-2xl backdrop-blur-md"
                  style={{
                    backgroundColor: "rgba(22, 27, 34, 0.95)",
                    borderColor: `color-mix(in srgb, ${color} 30%, transparent)`,
                  }}
                >
                  {/* Tooltip header */}
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm" aria-hidden="true">
                      {icon}
                    </span>
                    <span
                      className="text-[10px] font-mono font-bold uppercase tracking-wider"
                      style={{ color }}
                    >
                      {problem.label}
                    </span>
                  </div>
                  {/* Tooltip body */}
                  <p className="text-xs leading-relaxed text-text-hi/80 font-body whitespace-normal break-words">
                    {problem.tooltip}
                  </p>
                  {/* Caret/arrow — points toward the cell */}
                  <div
                    className="absolute w-2 h-2 rotate-45"
                    style={{
                      left: pos.arrowLeft,
                      backgroundColor: "rgba(22, 27, 34, 0.95)",
                      ...(pos.placement === "above"
                        ? {
                            bottom: -4,
                            borderRight: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
                            borderBottom: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
                          }
                        : {
                            top: -4,
                            borderLeft: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
                            borderTop: `1px solid color-mix(in srgb, ${color} 30%, transparent)`,
                          }),
                    }}
                    aria-hidden="true"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </td>
  );
}
