/**
 * ──────────────────────────────────────────────────────────
 *  POST-BUILD: nest the static export under the deploy sub-route.
 *
 *  Next's `output: "export"` writes HTML to `out/` and bakes the
 *  `basePath` into every asset URL — but it does NOT physically place
 *  the files under that sub-path. Cloudflare Pages serves the output
 *  directory at the site root, so without this step the assets (which
 *  point at /<basePath>/_next/...) all 404.
 *
 *  This moves the whole export into `out/<basePath>/` so the physical
 *  paths match the URLs. The sub-route is read from next.config.mjs —
 *  that file stays the SINGLE SOURCE OF TRUTH.
 * ──────────────────────────────────────────────────────────
 */
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import nextConfig from "../next.config.mjs";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(projectRoot, "out");

// "/signal-in-the-noise" -> "signal-in-the-noise" (also tolerates nested paths)
const basePath = String(nextConfig.basePath ?? "").replace(/^\/+|\/+$/g, "");

if (!basePath) {
  console.log("[nest-export] basePath is empty — nothing to nest.");
  process.exit(0);
}

if (!existsSync(outDir)) {
  console.error("[nest-export] out/ not found — run `next build` first.");
  process.exit(1);
}

const targetDir = join(outDir, basePath);
const rootIndex = join(outDir, "index.html");
const nestedIndex = join(targetDir, "index.html");

// Idempotent: if it's already nested, do nothing.
if (!existsSync(rootIndex) && existsSync(nestedIndex)) {
  console.log(`[nest-export] Already nested under /${basePath} — skipping.`);
  process.exit(0);
}

// Move the whole export aside, then drop it back under the sub-route.
// A sibling temp dir keeps the rename on the same filesystem (no EXDEV).
const tmpDir = join(projectRoot, "out__nest_tmp");
rmSync(tmpDir, { recursive: true, force: true });

renameSync(outDir, tmpDir);
mkdirSync(dirname(targetDir), { recursive: true });
renameSync(tmpDir, targetDir);

console.log(`[nest-export] Static export nested under out/${basePath}/`);
