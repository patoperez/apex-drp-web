"use client";

import { type ReactNode } from "react";

/**
 * GridBackground — the barely-visible cell grid that evokes Excel's DNA.
 *
 * Renders a repeating CSS grid pattern behind content. Supports both
 * dark and light variants via the `variant` prop.
 */
export function GridBackground({
  children,
  variant = "dark",
  className = "",
  cellSize = 48,
}: {
  children?: ReactNode;
  variant?: "dark" | "light";
  className?: string;
  cellSize?: number;
}) {
  const lineColor =
    variant === "dark"
      ? "rgba(255, 255, 255, 0.04)"
      : "rgba(0, 0, 0, 0.05)";

  return (
    <div className={`relative ${className}`}>
      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(to right, ${lineColor} 1px, transparent 1px),
            linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)
          `,
          backgroundSize: `${cellSize}px ${cellSize}px`,
        }}
      />
      {/* Content */}
      <div className="relative">{children}</div>
    </div>
  );
}
