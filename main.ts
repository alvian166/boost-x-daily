// Boost X Daily entry program (Node 22, standard library only).
//
// The entry itself is the set of X posts listed in POSTS.json at the
// repository root. This program hands that list to the grader: it
// validates every address, then writes the list as POSTS.json into
// the output directory. Outside the grader's container,
// MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot and
// /output.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");

let parsed: { posts?: unknown };
try {
  parsed = JSON.parse(readFileSync(sourcePath, "utf8"));
} catch (err) {
  console.error(`cannot read ${sourcePath}: ${(err as Error).message}`);
  process.exit(1);
}

const posts = parsed.posts;
if (!Array.isArray(posts) || posts.length === 0) {
  console.error("POSTS.json must hold a non-empty posts array");
  process.exit(1);
}
for (const entry of posts) {
  const ok =
    typeof entry === "string" &&
    /^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(entry);
  if (!ok) {
    console.error(`not an X post address: ${String(entry)}`);
    process.exit(1);
  }
}

mkdirSync(outDir, { recursive: true });
const targetPath = join(outDir, "POSTS.json");
const payload = JSON.stringify({ posts }, null, 2) + "\n";
writeFileSync(targetPath, payload);
console.log(`wrote ${posts.length} post addresses to ${targetPath}`);
