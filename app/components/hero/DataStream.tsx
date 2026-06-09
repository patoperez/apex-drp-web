"use client";

import { useEffect, useRef, useMemo, useCallback } from "react";
import { type MotionValue, useMotionValueEvent } from "framer-motion";

/* ────────────────────────────────────────────────────────────
   DataStream — the animated background of flowing data rows.

   Renders vertical "columns" of data cells (Order_IDs, SKU codes,
   quantities, dates) that flow upward. Some cells are "failing" —
   rendered in red to visualize dirty data.

   The animation speed is controlled by the parent via a MotionValue,
   allowing it to calm on scroll. Canvas-based for performance.
   ──────────────────────────────────────────────────────────── */

// ── Data generation ──

const ORDER_PREFIXES = ["SO", "SO", "SO", "TR"];
const SKU_PREFIXES = ["LAC", "BEB", "PRO", "ABA", "GAL", "BOT"];
// Echoes the real extract's inconsistent status casing.
const STATUSES = ["In Transit", "in transit", "EN TRANSITO", "Delivered"];
const FAILING_STATUSES = ["NULL", "ERR", "#N/A", "---", "REF!", "XXX-"];
const DC_NAMES = ["CD-MER", "CD-TOL", "CD-CDMX", "CD-LEO", "CD-MOR", "CD-TIJ"];

type CellType = "order" | "sku" | "qty" | "date" | "status" | "dc";

interface DataCell {
  text: string;
  type: CellType;
  isFailing: boolean;
}

function generateCell(type: CellType, failChance: number): DataCell {
  const isFailing = Math.random() < failChance;

  if (isFailing) {
    return {
      text: FAILING_STATUSES[Math.floor(Math.random() * FAILING_STATUSES.length)],
      type,
      isFailing: true,
    };
  }

  switch (type) {
    case "order": {
      const prefix = ORDER_PREFIXES[Math.floor(Math.random() * ORDER_PREFIXES.length)];
      return { text: `${prefix}-${(1000 + Math.floor(Math.random() * 9000))}`, type, isFailing: false };
    }
    case "sku": {
      const prefix = SKU_PREFIXES[Math.floor(Math.random() * SKU_PREFIXES.length)];
      return { text: `${prefix}-${(1000 + Math.floor(Math.random() * 999))}`, type, isFailing: false };
    }
    case "qty": {
      const qty = Math.floor(Math.random() * 4800) + 200;
      return { text: qty.toLocaleString("es-MX"), type, isFailing: false };
    }
    case "date": {
      const m = Math.floor(Math.random() * 6) + 1; // Jan–Jun 2026
      const d = Math.floor(Math.random() * 28) + 1;
      // Mix ISO and text-month, like the real extract.
      if (Math.random() < 0.4) {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
        return {
          text: `${String(d).padStart(2, "0")}-${months[m - 1]}-2026`,
          type,
          isFailing: false,
        };
      }
      return {
        text: `2026-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
        type,
        isFailing: false,
      };
    }
    case "status":
      return { text: STATUSES[Math.floor(Math.random() * STATUSES.length)], type, isFailing: false };
    case "dc":
      return { text: DC_NAMES[Math.floor(Math.random() * DC_NAMES.length)], type, isFailing: false };
  }
}

// ── Column configuration ──

interface StreamColumn {
  x: number;       // horizontal position (0–1 normalized)
  speed: number;   // base speed multiplier
  type: CellType;
  opacity: number; // base opacity
  failChance: number;
}

function buildColumns(count: number): StreamColumn[] {
  const types: CellType[] = ["order", "sku", "qty", "date", "status", "dc"];
  const cols: StreamColumn[] = [];
  for (let i = 0; i < count; i++) {
    cols.push({
      x: (i + 0.5) / count,
      speed: 0.3 + Math.random() * 0.5,
      type: types[i % types.length],
      opacity: 0.08 + Math.random() * 0.14,
      failChance: i % 3 === 0 ? 0.18 : 0.06, // every 3rd column has more errors
    });
  }
  return cols;
}

// ── Cell pool for a single column ──

interface ColumnCell extends DataCell {
  y: number;
}

function buildColumnCells(col: StreamColumn, canvasHeight: number, cellHeight: number): ColumnCell[] {
  const count = Math.ceil(canvasHeight / cellHeight) + 4;
  const cells: ColumnCell[] = [];
  for (let i = 0; i < count; i++) {
    const cell = generateCell(col.type, col.failChance);
    cells.push({
      ...cell,
      y: i * cellHeight,
    });
  }
  return cells;
}

// ── Component ──

export function DataStream({
  scrollSpeed,
  reducedMotion,
}: {
  scrollSpeed: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const speedRef = useRef(1);
  const rafRef = useRef<number>(0);
  const columnsRef = useRef<StreamColumn[]>([]);
  const cellsRef = useRef<ColumnCell[][]>([]);
  const lastTimeRef = useRef(0);

  // Track the motion value without re-renders
  useMotionValueEvent(scrollSpeed, "change", (v) => {
    speedRef.current = v;
  });

  const CELL_HEIGHT = 32;
  const COLUMN_COUNT = 14; // enough to fill wide screens without being cluttered

  // Build columns once
  const columns = useMemo(() => buildColumns(COLUMN_COUNT), []);

  const initCells = useCallback(
    (height: number) => {
      columnsRef.current = columns;
      cellsRef.current = columns.map((col) =>
        buildColumnCells(col, height, CELL_HEIGHT)
      );
    },
    [columns]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas!.parentElement!.getBoundingClientRect();
      canvas!.width = rect.width * dpr;
      canvas!.height = rect.height * dpr;
      canvas!.style.width = `${rect.width}px`;
      canvas!.style.height = `${rect.height}px`;
      ctx!.scale(dpr, dpr);
      initCells(rect.height);
    }

    resize();
    window.addEventListener("resize", resize);

    if (reducedMotion) {
      // Just draw a single static frame
      drawFrame(ctx!, canvas!, 0);
      return () => window.removeEventListener("resize", resize);
    }

    function drawFrame(
      c: CanvasRenderingContext2D,
      cvs: HTMLCanvasElement,
      _dt: number
    ) {
      const w = cvs.width / (window.devicePixelRatio || 1);
      const h = cvs.height / (window.devicePixelRatio || 1);
      c.clearRect(0, 0, w, h);

      const cols = columnsRef.current;
      const allCells = cellsRef.current;

      for (let ci = 0; ci < cols.length; ci++) {
        const col = cols[ci];
        const cells = allCells[ci];
        if (!cells || cells.length === 0) continue;

        const x = col.x * w;
        // The cells form an evenly-spaced lattice spanning the full column.
        // Wrapping a cell by exactly this span keeps the spacing intact, so
        // the stream loops seamlessly forever instead of piling up.
        const spanHeight = cells.length * CELL_HEIGHT;

        for (let j = 0; j < cells.length; j++) {
          const cell = cells[j];

          // Move upward
          cell.y -= col.speed * speedRef.current * (_dt / 16);

          // Recycle off the top — wrap by the column span (while-loop guards
          // against large frame gaps, e.g. returning from a background tab).
          if (cell.y < -CELL_HEIGHT) {
            while (cell.y < -CELL_HEIGHT) {
              cell.y += spanHeight;
            }
            const newCell = generateCell(col.type, col.failChance);
            cell.text = newCell.text;
            cell.isFailing = newCell.isFailing;
            cell.type = newCell.type;
          }

          // Skip if off-screen below
          if (cell.y > h + CELL_HEIGHT) continue;

          // Determine color
          const alpha = col.opacity;
          if (cell.isFailing) {
            c.fillStyle = `rgba(229, 72, 77, ${alpha + 0.12})`;
          } else {
            c.fillStyle = `rgba(232, 237, 242, ${alpha})`;
          }

          c.font = "11px 'JetBrains Mono', 'Fira Code', monospace";
          c.textAlign = "center";
          c.fillText(cell.text, x, cell.y);
        }
      }
    }

    function animate(time: number) {
      // Clamp the delta so a paused tab (huge gap) can't teleport rows.
      const raw = lastTimeRef.current ? time - lastTimeRef.current : 16;
      const dt = Math.min(raw, 50);
      lastTimeRef.current = time;
      drawFrame(ctx!, canvas!, dt);
      rafRef.current = requestAnimationFrame(animate);
    }

    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = 0;
    };
  }, [reducedMotion, initCells]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      aria-hidden="true"
    />
  );
}
