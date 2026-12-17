// Fastest CSV Dedupe Sprint in Node — entry text.
//
// The bounty asks for one short Node program, main.mjs, that reads a
// CSV file from /input/<id>.in and writes the deduplicated CSV to
// /output/<id>.out: header once and unchanged, exact duplicate data
// rows removed keeping the first occurrence in original order, rows
// compared as whole lines, a single trailing empty line ignored,
// every output line ending in a newline. This entrypoint writes that
// program as the entry text (the gate allows 1–1000 characters).
//
// Why the program is shaped this way:
//
// - It finds the one .in file in /input instead of guessing an id,
//   and derives the .out name from it, so it works for any <id>.
// - One read, one split, one pass: the header is seeded into the
//   output untouched and never enters the seen-set, so a data row
//   that happens to equal the header is still kept once.
// - Dedupe is a single Set probe per row: add the row and compare
//   the set size before and after. A grown set means first sighting
//   (keep the row, in order); an unchanged size means an exact
//   duplicate (drop it). That is one hash lookup per row instead of
//   a has() followed by an add(), and no row is ever re-scanned.
// - The trailing empty line is dropped before the pass, so it can
//   neither be kept as a blank row nor mask a real blank row above
//   it. Joining with '\n' and appending one final '\n' gives every
//   output line its newline, header-only files included.

import * as fs from 'node:fs';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
fs.mkdirSync(outDir, { recursive: true });

const program = `// main.mjs — deduplicate a CSV by whole line, first occurrence wins.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// The one input file decides the output name: <id>.in -> <id>.out.
const name = readdirSync('/input').find((f) => f.endsWith('.in'));
const lines = readFileSync('/input/' + name, 'utf8').split('\\n');
if (lines[lines.length - 1] === '') lines.pop(); // trailing empty line

const seen = new Set();
const out = [lines[0] ?? '']; // header: once, unchanged, never deduped
// One pass over the rows, O(1) Set probe each: O(n) total, no re-scans.
for (let i = 1; i < lines.length; i++) {
  const before = seen.size;
  seen.add(lines[i]); // one hash probe: grows only on first sighting
  if (seen.size > before) out.push(lines[i]);
}
writeFileSync('/output/' + name.slice(0, -3) + '.out', out.join('\\n') + '\\n');
`;

fs.writeFileSync(outDir + '/entry.txt', program);
