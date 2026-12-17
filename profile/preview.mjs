// Local preview: README layout at GitHub's width (888px), light and dark, served on localhost.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = +process.env.PORT || 4173;
const readme = readFileSync(join(root, 'README.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');

const view = (theme) => {
  // Replace each <picture> with the explicit light/dark image so the preview doesn't depend on OS theme.
  const body = readme.replace(/<picture>[\s\S]*?<img src="\.\/profile\/cards\/([\w-]+)-light\.svg"([^>]*)>[\s\S]*?<\/picture>/g, (_, id, rest) => `<img src="/profile/cards/${id}-${theme}.svg"${rest}>`);
  const [bg, fg] = theme === 'dark' ? ['#0d1117', '#e6edf3'] : ['#ffffff', '#1f2328'];
  return `<section style="background:${bg};color:${fg}"><h2>${theme} mode</h2><article>${body}</article></section>`;
};
const page = `<!doctype html><meta charset="utf-8"><title>Profile preview</title>
<style>body{margin:0;font:14px system-ui;display:flex;gap:0;flex-wrap:wrap;justify-content:center}
section{padding:16px 32px 48px;box-sizing:border-box}h2{margin:0 0 12px;font-size:14px;opacity:.6}
article{width:888px}article div{text-align:center}article img{vertical-align:top}article a{display:inline}
article p,article div{margin:0}</style>${view('light')}${view('dark')}`;

const types = { '.svg': 'image/svg+xml', '.png': 'image/png', '.html': 'text/html' };
createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(page); }
  const f = join(root, p);
  if (!f.startsWith(join(root, 'profile', 'cards')) || !existsSync(f)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
}).listen(port, () => console.log(`Preview: http://localhost:${port}/`));
