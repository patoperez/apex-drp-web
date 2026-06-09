"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GridBackground, CellLabel } from "../excel-motifs";

/* ────────────────────────────────────────────────────────────
   Section 4 — The Cleaning / Invisible Work

   A "clean sheet" luminous section. Before/after of the data.
   Two honestly-told lessons (the dates problem; the false-orphans
   bug — keyed off weight vs shelf life).
   ──────────────────────────────────────────────────────────── */

/* ── Before / After data rows ── */
const TRANSFORMATIONS = [
  {
    id: "dates",
    before: {
      label: "Dispatch_Date",
      value: "03-Jun-2026",
      note: "Text-month — ISO elsewhere",
    },
    after: {
      label: "Dispatch_Date_Std",
      value: "2026-06-03",
      note: "ISO 8601 — one format",
    },
    color: "var(--color-sem-amber)",
  },
  {
    id: "nullweight",
    before: {
      label: "Weight_kg",
      value: "",
      displayValue: "NULL",
      note: "No weight → invisible row",
    },
    after: {
      label: "Weight_kg_Clean",
      value: "1.05",
      note: "Imputed from SKU historical avg",
    },
    color: "var(--color-sem-red)",
  },
  {
    id: "negqty",
    before: {
      label: "Qty",
      value: "-25",
      note: "Negative — return? error?",
    },
    after: {
      label: "Qty_Abs",
      value: "25",
      note: "Absolute value + flagged for review",
    },
    color: "var(--color-sem-red)",
  },
  {
    id: "orphansku",
    before: {
      label: "SKU",
      value: "XXX-8415",
      note: "XXX- = SAP capture error",
    },
    after: {
      label: "SKU_Status",
      value: "ORPHAN",
      note: "Quarantined — excluded from allocation",
    },
    color: "var(--color-sem-red)",
  },
];

/* ── The two "lesson" stories ── */
const LESSONS = [
  {
    id: "dates-lesson",
    number: "Lesson 01",
    title: "The dates that lied",
    body: `Dispatch_Date arrived in two formats at once. Most rows were ISO — "2026-05-31" — but a stubborn minority were text-month: "31-May-2026". No flag marked which was which. Parse the whole column as ISO and the text-month rows fail silently, dropping out of every transit-time calculation and making the network look faster than it really is. Parse it the other way and the ISO rows break instead. The fix was disciplined, not clever: detect the format row by row, normalize everything to ISO, and reject anything that still refused to parse so nothing failed in silence. A short Power Query step — and every duration built on top of it became trustworthy.`,
    color: "var(--color-sem-amber)",
  },
  {
    id: "orphans-lesson",
    number: "Lesson 02",
    title: "The phantom SKUs",
    body: `Twelve orders pointed at SKU codes that matched nothing in the product master — and all twelve shared the same XXX- prefix. That prefix is the tell: it's what SAP writes when the capture step fails, so these weren't products, they were data-entry ghosts. They couldn't be weighed, costed, or allocated. The easy move is to delete them and move on. But deleting also erases a real signal: twelve orders' worth of demand that someone genuinely tried to place. So they're quarantined, not buried — pulled out of the allocation math, listed on a reconciliation report, and handed back to the team that owns SAP capture. A broken row still tells you something; the job is to flag it, not hide it.`,
    color: "var(--color-sem-green)",
  },
];

export function CleaningSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      ref={sectionRef}
      id="cleaning"
      className="relative py-24 md:py-32 overflow-hidden"
      style={{ background: "var(--color-bg-light)" }}
    >
      <GridBackground variant="light" className="absolute inset-0" cellSize={56} />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        {/* ── Section intro ── */}
        <motion.div
          className="mb-16 md:mb-20 max-w-2xl"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
        >
          <CellLabel label="D1" className="!text-text-lo mb-4" />

          <h2 className="font-display text-3xl font-bold tracking-tight text-text-hi-light sm:text-4xl md:text-5xl">
            The invisible work.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-text-lo md:text-lg max-w-xl">
            Before a single order can be counted, it has to be made true.
            This is the unglamorous, detail-heavy layer where the extract
            stops lying — two real problems from the Apex data, and how each
            one was run to ground.
          </p>
        </motion.div>

        {/* ── Before / After grid ── */}
        <motion.div
          className="mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <h3 className="font-display text-lg font-semibold text-text-hi-light mb-6 flex items-center gap-3">
            <span className="text-[10px] font-mono text-brand-green font-bold uppercase tracking-widest">
              Before → After
            </span>
          </h3>

          <div className="grid gap-4">
            {TRANSFORMATIONS.map((t, i) => (
              <motion.div
                key={t.id}
                className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4 rounded-lg border border-[rgba(0,0,0,0.06)] bg-white p-4 shadow-sm"
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.5,
                  delay: prefersReducedMotion ? 0 : i * 0.08,
                }}
              >
                {/* Before */}
                <div className="flex items-center gap-3">
                  <div className="shrink-0 w-1 h-10 rounded-full" style={{ backgroundColor: t.color }} />
                  <div>
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-text-lo">
                      {t.before.label}
                    </span>
                    <span
                      className="block text-base font-mono font-semibold"
                      style={{ color: t.color }}
                    >
                      {(t.before.displayValue ?? t.before.value) || (
                        <span className="italic text-xs opacity-60">NULL</span>
                      )}
                    </span>
                    <span className="block text-[11px] text-text-lo mt-0.5">
                      {t.before.note}
                    </span>
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden sm:flex items-center justify-center">
                  <motion.div
                    className="w-8 h-px bg-[rgba(0,0,0,0.15)] relative"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.4,
                      delay: prefersReducedMotion ? 0 : 0.3 + i * 0.08,
                    }}
                  >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[5px] border-l-[rgba(0,0,0,0.15)] border-t-[3px] border-t-transparent border-b-[3px] border-b-transparent" />
                  </motion.div>
                </div>

                {/* After */}
                <div className="flex items-center gap-3">
                  <div className="shrink-0 w-1 h-10 rounded-full bg-sem-green" />
                  <div>
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-text-lo">
                      {t.after.label}
                    </span>
                    <span className="block text-base font-mono font-semibold text-sem-green">
                      {t.after.value}
                    </span>
                    <span className="block text-[11px] text-text-lo mt-0.5">
                      {t.after.note}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Lessons ── */}
        <div className="grid gap-8 md:grid-cols-2">
          {LESSONS.map((lesson, i) => (
            <motion.article
              key={lesson.id}
              className="rounded-xl border border-[rgba(0,0,0,0.06)] bg-white p-6 md:p-8 shadow-sm"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: 0.6,
                delay: prefersReducedMotion ? 0 : i * 0.15,
              }}
            >
              <span
                className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest mb-3"
                style={{ color: lesson.color }}
              >
                {lesson.number}
              </span>
              <h3 className="font-display text-xl font-bold text-text-hi-light mb-4 tracking-tight">
                {lesson.title}
              </h3>
              <p className="text-sm leading-[1.8] text-text-lo">
                {lesson.body}
              </p>
            </motion.article>
          ))}
        </div>

        {/* ── Post-lessons note ── */}
        <motion.p
          className="mt-12 text-sm text-text-lo leading-relaxed max-w-lg"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
        >
          These two stories are why the cleaning layer exists as a separate
          stage. It's not preprocessing — it's{" "}
          <span className="font-medium text-text-hi-light">
            quality assurance
          </span>
          . The model is only as honest as the data it accepts.
        </motion.p>
      </div>
    </section>
  );
}
