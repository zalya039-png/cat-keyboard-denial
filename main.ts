// "Wasn't Me" — a one-frame picture entry (Node 22, standard library only).
// The picture beside this file is the entry: a chubby orange cat caught
// sitting on the keyboard, paw still on the keys, gibberish glowing in the
// chat window behind it, wearing the most innocent denying face it owns.
// This program validates the image against the gate (a whole PNG of at most
// 1 MiB and 1024x1024) and copies it to the output directory.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1_048_576; // 1 MiB gate
const MAX_SIDE = 1024;

function pngSize(buf: Buffer): { width: number; height: number } {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < signature.length; i++) {
    if (buf[i] !== signature[i]) throw new Error('entry.png is not a PNG');
  }
  // IHDR is the first chunk: width and height are big-endian at bytes 16..24.
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const bytes = statSync(source).size;
if (bytes > MAX_BYTES) throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB gate`);
const { width, height } = pngSize(readFileSync(source));
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} gate`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, 'entry.png'));
console.log(
  `wrote ${join(outDir, 'entry.png')} (${width}x${height}, ${bytes} bytes) — paw on keys, face innocent, cat denies everything`,
);
