"use client";

/**
 * CellLabel — a small typographic detail that nods to Excel cell references.
 *
 * Used to label sections with references like "A1", "fx", or custom text
 * in a monospaced, muted style with an optional green selection-box outline.
 */
export function CellLabel({
  label = "A1",
  showBorder = false,
  className = "",
}: {
  label?: string;
  showBorder?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`
        inline-flex items-center gap-1
        font-mono text-xs tracking-wider uppercase
        text-text-lo
        ${showBorder ? "border border-brand-green px-1.5 py-0.5 rounded-sm" : ""}
        ${className}
      `}
    >
      {label}
    </span>
  );
}
