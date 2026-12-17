// Validates every card: well-formed XML, GitHub-safe (no scripts/external files), embedded font, rasterises.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'cards');
const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));
let bad = 0;
const fail = (f, m) => { bad++; console.error(`FAIL ${f}: ${m}`); };

function wellFormed(s) {
  const stack = [];
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<\/([\w:-]+)\s*>|<([\w:-]+)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>|<|[^<]+/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[0] === '<') return 'stray "<" at ' + m.index;
    if (m[1]) { if (stack.pop() !== m[1]) return `mismatched </${m[1]}> at ${m.index}`; }
    else if (m[2] && !m[4]) stack.push(m[2]);
    else if (!m[2] && !m[0].startsWith('<') && /&(?!(amp|lt|gt|quot|apos|#\d+);)/.test(m[0])) return 'bad entity at ' + m.index;
  }
  return stack.length ? 'unclosed <' + stack.pop() + '>' : null;
}

for (const f of files) {
  const s = readFileSync(join(dir, f), 'utf8');
  const err = wellFormed(s);
  if (err) fail(f, err);
  if (/<script|<foreignObject|\son\w+=|:hover|<image|<link|@import|url\((?!data:|#)/i.test(s)) fail(f, 'contains script/hover/external reference');
  if (/href=|xlink:/.test(s)) fail(f, 'contains href');
  if (!s.includes('font/woff2;base64')) fail(f, 'no embedded font');
  if (!s.includes('prefers-reduced-motion')) fail(f, 'no reduced-motion rule');
  if (!/<title>/.test(s) || !/aria-label=/.test(s)) fail(f, 'missing title/aria-label');
  try { await sharp(Buffer.from(s)).metadata(); } catch (e) { fail(f, 'does not parse as an image: ' + e.message); }
}
const readme = readFileSync(join(dir, '..', '..', 'README.md'), 'utf8');
for (const m of readme.matchAll(/<img [^>]*>/g)) if (!/ alt="[^"]+"/.test(m[0])) fail('README.md', 'img without alt: ' + m[0]);
console.log(bad ? `${bad} problem(s)` : `OK: ${files.length} SVGs valid`);
process.exit(bad ? 1 : 0);
