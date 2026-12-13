import { readFile, writeFile, mkdir, chmod, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { LINE } from './excuse.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MIN_CHARS = 1;
const MAX_CHARS = 300;

function check(text: string): void {
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    throw new Error(`line is ${text.length} characters, outside ${MIN_CHARS}..${MAX_CHARS}`);
  }
  if (text.trim().length === 0) throw new Error('line is only whitespace');
  if (/[\r\n\u2028\u2029]/.test(text)) throw new Error('line is not a single line');
  if (/[\u0000-\u001f\u007f]/.test(text)) throw new Error('line contains control characters');
}

const bytes = new TextEncoder().encode(LINE);
check(LINE);

await mkdir(outDir, { recursive: true });
const dst = join(outDir, 'entry.txt');
await writeFile(dst, bytes);
await chmod(dst, 0o644); // the grader reads /output as another user: every file there must be readable by any user
const back = await readFile(dst);
if (new TextDecoder().decode(back) !== LINE) throw new Error('read-back mismatch after write');
const st = await stat(dst);
if (st.size !== bytes.length) throw new Error('written size differs from source');

console.log(JSON.stringify({ ok: true, chars: LINE.length, bytes: bytes.length, out: dst }));
