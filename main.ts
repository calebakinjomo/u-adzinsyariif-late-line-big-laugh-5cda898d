// Late Line, Big Laugh — one-line late-for-work excuse.
//
// The program is deterministic: it always writes the same single line to
// /output/entry.txt. The line is a straight-faced excuse with a fresh twist:
// a mundane, stubborn animal, not a stock excuse (no traffic, no alarm,
// no delayed train).
//
// Contract (entry gate): UTF-8, 1-140 characters, not only whitespace,
// a single line, no trailing newline.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ENTRY =
  "Sorry I'm late \u2014 a swan crossed the road in front of me and refused to hurry.";

const OUT_PATH = "/output/entry.txt";

function checkEntry(text: string): void {
  if (text.length === 0 || text.length > 140) {
    throw new Error(`entry must be 1-140 characters, got ${text.length}`);
  }
  // The playoff tie-break is by byte size, so guard bytes too: a multibyte
  // character (e.g. the em dash) must not push the entry over 140 bytes.
  const byteLength = Buffer.byteLength(text, "utf8");
  if (byteLength > 140) {
    throw new Error(`entry must be at most 140 bytes, got ${byteLength}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

checkEntry(ENTRY);
mkdirSync("/output", { recursive: true });
writeFileSync(OUT_PATH, ENTRY, "utf8");
// Verify what landed on disk matches the guarded entry byte-for-byte:
// a truncated or recoded write must fail loudly instead of shipping a
// different entry than the one that passed the gate.
const written = readFileSync(OUT_PATH, "utf8");
if (written !== ENTRY) {
  throw new Error("entry on disk does not match the guarded entry");
}
console.log(`wrote ${ENTRY.length} chars to ${OUT_PATH}`);
