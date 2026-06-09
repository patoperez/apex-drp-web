"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * FormulaBar — the Excel formula bar motif.
 *
 * Types out an Excel formula character-by-character and then
 * "resolves" it — transitioning from the formula text to a
 * visual result (children or a resolved value).
 */
export function FormulaBar({
  formula = '=IF(A1>0,"Signal","Noise")',
  resolvedValue,
  className = "",
  typingSpeed = 40,
  delayBeforeResolve = 800,
}: {
  formula?: string;
  resolvedValue?: string;
  className?: string;
  typingSpeed?: number;
  delayBeforeResolve?: number;
}) {
  const [displayText, setDisplayText] = useState("");
  const [isResolved, setIsResolved] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayText(resolvedValue ?? formula);
      setIsResolved(!!resolvedValue);
      return;
    }

    let charIndex = 0;
    intervalRef.current = setInterval(() => {
      if (charIndex < formula.length) {
        setDisplayText(formula.slice(0, charIndex + 1));
        charIndex++;
      } else {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (resolvedValue) {
          setTimeout(() => {
            setDisplayText(resolvedValue);
            setIsResolved(true);
          }, delayBeforeResolve);
        }
      }
    }, typingSpeed);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [formula, resolvedValue, typingSpeed, delayBeforeResolve, prefersReducedMotion]);

  return (
    <div
      className={`
        flex items-center gap-3
        bg-bg-dark-2 border border-[rgba(255,255,255,0.08)]
        rounded-md px-4 py-2.5
        font-mono text-sm
        ${className}
      `}
    >
      {/* fx label */}
      <span className="text-text-lo text-xs font-semibold italic shrink-0">
        fx
      </span>
      <div className="h-4 w-px bg-[rgba(255,255,255,0.1)]" />
      {/* Formula / resolved value */}
      <motion.span
        className={isResolved ? "text-brand-green-bright" : "text-text-hi"}
        layout
      >
        {displayText}
        {!isResolved && (
          <motion.span
            className="inline-block w-0.5 h-4 bg-accent-cyan ml-0.5 align-middle"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
          />
        )}
      </motion.span>
    </div>
  );
}
