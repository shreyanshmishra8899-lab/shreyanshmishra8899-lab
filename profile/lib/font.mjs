import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);
const dir = require.resolve('@fontsource/jetbrains-mono/package.json').replace(/package\.json$/, 'files/');
const src = {
  400: readFileSync(dir + 'jetbrains-mono-latin-400-normal.woff2'),
  700: readFileSync(dir + 'jetbrains-mono-latin-700-normal.woff2'),
};
const cache = new Map();

// @font-face CSS with JetBrains Mono cut down to exactly the given characters.
export async function fontCss(chars) {
  const text = [...new Set(chars + ' ')].sort().join('');
  if (cache.has(text)) return cache.get(text);
  const faces = [];
  for (const w of [400, 700]) {
    const buf = await subsetFont(src[w], text, { targetFormat: 'woff2' });
    faces.push(`@font-face{font-family:'JB';font-weight:${w};src:url(data:font/woff2;base64,${buf.toString('base64')}) format('woff2')}`);
  }
  const css = faces.join('');
  cache.set(text, css);
  return css;
}
