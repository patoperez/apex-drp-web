"use client";

/**
 * Dirty data table dataset — the real rows from the Apex in-transit extract.
 *
 * Each row is an actual record from the source SAP transit extract, chosen
 * because it illustrates a specific, real data-quality problem the cleaning
 * layer had to solve. Some cells carry a "problem" the reader can discover
 * by hovering/tapping. Product descriptions stay in Spanish (Mexican FMCG
 * operation); SAP field values arrive exactly as the source system emits
 * them — including the inconsistencies.
 *
 * Problem types:
 *   - orphan_code:  SKU code not in the product master (XXX- = SAP capture error)
 *   - status_case:  SAP_Status arrives inconsistently cased
 *   - mixed_date:   text-month date in a column that is ISO elsewhere
 *   - negative_qty: negative quantity (impossible)
 *   - zero_qty:     zero quantity (nothing ships)
 *   - null_weight:  weight missing in the master (no load planning possible)
 *   - text_format:  ALL-CAPS / double-spaced / lowercase free-text in a structured field
 *   - fefo_risk:    short-shelf-life dairy sitting too long in transit
 */

export type ProblemType =
  | "orphan_code"
  | "status_case"
  | "mixed_date"
  | "negative_qty"
  | "zero_qty"
  | "null_weight"
  | "text_format"
  | "fefo_risk";

export interface CellProblem {
  type: ProblemType;
  /** Short badge text shown in the tooltip header. */
  label: string;
  tooltip: string;
}

export interface DirtyRow {
  id: string;
  orderId: string;
  sku: string;
  description: string;
  qty: string;
  weight: string;
  dispatchDate: string;
  status: string;
  destination: string;
  problems: Record<string, CellProblem>;
}

export const COLUMN_HEADERS = [
  { key: "orderId", label: "Order_ID" },
  { key: "sku", label: "SKU" },
  { key: "description", label: "Description" },
  { key: "qty", label: "Qty" },
  { key: "weight", label: "Weight_kg" },
  { key: "dispatchDate", label: "Dispatch_Date" },
  { key: "status", label: "SAP_Status" },
  { key: "destination", label: "Destination" },
] as const;

export type ColumnKey = (typeof COLUMN_HEADERS)[number]["key"];

export const DIRTY_DATA: DirtyRow[] = [
  {
    // Clean baseline — what a correct row looks like.
    id: "r1",
    orderId: "SO-50312",
    sku: "LAC-1013",
    description: "Leche Entera 1L",
    qty: "703",
    weight: "8.32",
    dispatchDate: "2026-05-31",
    status: "In Transit",
    destination: "CD-MER",
    problems: {},
  },
  {
    id: "r2",
    orderId: "SO-50624",
    sku: "XXX-8415",
    description: "",
    qty: "768",
    weight: "",
    dispatchDate: "03-Jun-2026",
    status: "EN TRANSITO",
    destination: "CD-TOL",
    problems: {
      sku: {
        type: "orphan_code",
        label: "orphan SKU",
        tooltip:
          'Orphan code — "XXX-8415" isn\'t in the product master. Codes starting with XXX- are SAP capture errors: a real shipment pointing at a product that doesn\'t exist on file. It can\'t be weighed, costed, or allocated.',
      },
      dispatchDate: {
        type: "mixed_date",
        label: "mixed date format",
        tooltip:
          'Mixed date format — "03-Jun-2026" is text-month, but other rows use ISO ("2026-05-31"). Two formats in one column. Parse the wrong one and the entire transit timeline shifts.',
      },
      status: {
        type: "status_case",
        label: "status casing",
        tooltip:
          'Inconsistent status — "EN TRANSITO" is the same state as "In Transit" and "in transit" elsewhere in the file. One status, three spellings. Counting in-transit orders means standardizing every variant first.',
      },
    },
  },
  {
    id: "r3",
    orderId: "SO-50817",
    sku: "XXX-8945",
    description: "",
    qty: "906",
    weight: "",
    dispatchDate: "02-Jun-2026",
    status: "in transit",
    destination: "CD-TOL",
    problems: {
      sku: {
        type: "orphan_code",
        label: "orphan SKU",
        tooltip:
          'Orphan code — another XXX- SKU with no master match. A second SAP capture error pointing at a phantom product.',
      },
      status: {
        type: "status_case",
        label: "status casing",
        tooltip:
          'Lowercase status — "in transit" again, this time fully lowercase. The same state spelled a third way. Every variant has to collapse to one before the data can be counted.',
      },
    },
  },
  {
    id: "r4",
    orderId: "SO-50095",
    sku: "PRO-1012",
    description: "Temporada Pack 6",
    qty: "-25",
    weight: "4.10",
    dispatchDate: "2026-06-03",
    status: "In Transit",
    destination: "CD-CDMX",
    problems: {
      qty: {
        type: "negative_qty",
        label: "negative quantity",
        tooltip:
          "Negative quantity — you can't dispatch -25 cases. Likely a return miscoded as a shipment. The model has to quarantine it, not sum it, or every demand total downstream is wrong.",
      },
    },
  },
  {
    id: "r5",
    orderId: "SO-50709",
    sku: "ABA-1017",
    description: "Frijol 1kg",
    qty: "0",
    weight: "1.80",
    dispatchDate: "02-Jun-2026",
    status: "In Transit",
    destination: "CD-SAL",
    problems: {
      qty: {
        type: "zero_qty",
        label: "zero quantity",
        tooltip:
          "Zero quantity — an order line for 0 cases. Nothing ships, but it still inflates the order count and skews fill-rate math if it isn't filtered out first.",
      },
    },
  },
  {
    id: "r6",
    orderId: "SO-50058",
    sku: "BEB-1002",
    description: "REFRESCO COLA 1L",
    qty: "1980",
    weight: "",
    dispatchDate: "2026-06-03",
    status: "In Transit",
    destination: "CD-CHI",
    problems: {
      description: {
        type: "text_format",
        label: "ALL-CAPS text",
        tooltip:
          "Inconsistent casing — descriptions arrive ALL-CAPS, lowercase, and mixed-case across the extract. Group by description without standardizing casing first and one product splits into separate buckets.",
      },
      weight: {
        type: "null_weight",
        label: "missing weight",
        tooltip:
          "Missing weight — blank in the product master. Without kg per case there's no truck fill rate and no load plan; the line is invisible to logistics until the weight is backfilled.",
      },
    },
  },
  {
    id: "r7",
    orderId: "SO-50776",
    sku: "BEB-1016",
    description: "Refresco  Cola  2.5L",
    qty: "2683",
    weight: "",
    dispatchDate: "2026-06-02",
    status: "Delivered",
    destination: "CD-LEO",
    problems: {
      description: {
        type: "text_format",
        label: "double-spaced text",
        tooltip:
          'Hidden double spaces — "Refresco  Cola  2.5L" carries extra spaces between words. Invisible to the eye, fatal to a lookup: it won\'t match "Refresco Cola 2.5L" in the master.',
      },
      weight: {
        type: "null_weight",
        label: "missing weight",
        tooltip:
          "Missing weight — blank again. A second product with no master weight, so its trucks can't be load-planned until the value is recovered.",
      },
    },
  },
  {
    id: "r8",
    orderId: "SO-50491",
    sku: "PRO-1005",
    description: "Temporada Pack 3",
    qty: "1577",
    weight: "11.02",
    dispatchDate: "31-May-2026",
    status: "In Transit",
    destination: "CD-TIJ",
    problems: {
      dispatchDate: {
        type: "mixed_date",
        label: "mixed date format",
        tooltip:
          'Mixed date format — "31-May-2026" is text-month while most rows are ISO ("2026-06-03"). One column, two conventions. Every date has to be detected and normalized before any duration is trustworthy.',
      },
    },
  },
  {
    id: "r9",
    orderId: "SO-51008",
    sku: "LAC-1016",
    description: "Yoghurt Bebible 250ml",
    qty: "153",
    weight: "10.9",
    dispatchDate: "21-May-2026",
    status: "In Transit",
    destination: "CD-MOR",
    problems: {
      status: {
        type: "fefo_risk",
        label: "FEFO risk",
        tooltip:
          "FEFO risk — this dairy line (Yoghurt Bebible) has been In Transit since 21-May, about 13 days. Short-shelf-life product sitting that long risks rejection on arrival. First-Expired-First-Out flags it for priority handling.",
      },
    },
  },
  {
    id: "r10",
    orderId: "SO-50000",
    sku: "te helado 1l",
    description: "te helado 1l",
    qty: "1036",
    weight: "12.51",
    dispatchDate: "2026-06-03",
    status: "In Transit",
    destination: "CD-LEO",
    problems: {
      sku: {
        type: "text_format",
        label: "free-text SKU",
        tooltip:
          'Inconsistent naming — a lowercase product name ("te helado 1l") sitting where a structured SKU code belongs. Free-text in a key field: it joins to nothing in the master.',
      },
      description: {
        type: "text_format",
        label: "lowercase naming",
        tooltip:
          'Inconsistent naming — the description is fully lowercase with no standard convention. The same product can appear three ways across the file; only standardized naming makes it countable.',
      },
    },
  },
];

/** Count of total problems across all rows */
export const TOTAL_PROBLEM_COUNT = DIRTY_DATA.reduce(
  (sum, row) => sum + Object.keys(row.problems).length,
  0
);
