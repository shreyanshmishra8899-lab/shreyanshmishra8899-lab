import { Scene } from './svg.mjs';
import { mulberry32, hashSeed } from './theme.mjs';
import { layoutText } from './pixelfont.mjs';
import { icon } from './icons.mjs';
import { createHash } from 'node:crypto';

// 1. Header ---------------------------------------------------------------
export function header(cfg, theme, grid) {
  const S = new Scene({ w: 1280, h: 420, T: 13, theme, title: `${cfg.name} - ${cfg.role}, ${cfg.location}` });
  const dark = theme.name === 'dark', r7 = S.r7;
  // Face: 40x40 grid of rounded squares in 7 shades. Light mode: dark pixels = full shade.
  // Dark mode: shades flip (bright pixels = full shade) so the face still reads as a face.
  const N = 40, pitch = 9, fx = 40, fy = 30;
  const shade = (l) => (l === null ? 0 : 1 + Math.min(5, Math.floor((dark ? l : 1 - l) * 6)));
  grid.forEach((l, i) => {
    const cx = i % N, cy = (i / N) | 0, s = shade(l);
    S.add(S.rect(fx + cx * pitch, fy + cy * pitch, 7.4, 7.4, r7[s], { rx: 1.8, cls: `pop ${S.d((cx + cy) * 0.03)}` }));
  });

  // Name: 5x7 pixel font on a grid of squares that starts as a random contribution graph.
  const name = layoutText(cfg.name);
  // Squares shrink for long names so the whole name fits in the same area.
  const COLS = Math.max(48, name.cols + 2), gp = Math.min(16, 768 / COLS), sq = gp - 3;
  const ROWS = Math.round(208 / gp), gx = 460, gy = 36, off = Math.floor((ROWS - 7) / 2);
  const rnd = mulberry32(hashSeed(cfg.username));
  const cell = [];
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const v = rnd(), lvl = v < 0.45 ? 0 : v < 0.75 ? 1 : v < 0.93 ? 2 : 3;
    S.add(S.rect(gx + c * gp, gy + r * gp, sq, sq, theme.ramp[lvl], { rx: 2.5, cls: `pop ${S.d(c * 0.035 + rnd() * 0.3)}` }));
    cell.push([c, r]);
  }
  const top = theme.ramp[4];
  for (const key of name.lit) {
    const [c, r] = key.split(',').map(Number), cc = c + 1, rr = r + off;
    const x = gx + cc * gp, y = gy + rr * gp;
    S.add(S.rect(x, y, sq, sq, top, { rx: 2.5, cls: `lit ${S.d(2 + cc * 0.07)}` }));
  }
  for (const key of name.lit) {
    const [c, r] = key.split(',').map(Number), cc = c + 1, rr = r + off;
    S.add(S.rect(gx + cc * gp, gy + rr * gp, sq, sq, theme.sweep, { rx: 2.5, cls: `sweep ${S.d(6 + cc * 0.06 + rr * 0.03)}` }));
  }
  const ty = gy + ROWS * gp + 44;
  S.add(S.text(gx, ty, cfg.role, { size: 22, cls: `fade ${S.d(2.2)}` }));
  S.add(S.rect(gx, ty + 24, 12, 12, theme.ramp[3], { rx: 2, cls: `pop ${S.d(2.6)}` }));
  S.add(S.text(gx + 24, ty + 35, cfg.location, { size: 20, fill: theme.text2, cls: `fade ${S.d(2.6)}` }));
  return S;
}

// 2. About: git log --graph -------------------------------------------------
export function about(cfg, theme) {
  const rows = cfg.about, rh = 58, top = 96;
  const S = new Scene({ w: 1280, h: top + rows.length * rh + 34, T: 12, theme, title: 'About, as a git log' });
  const t = theme, nx = 62;
  S.add(S.rect(40, 30, 14, 14, t.ramp[4], { rx: 3 }));
  S.add(S.text(66, 44, '$ git log --graph --oneline', { size: 22, weight: 700 }));
  S.add(S.rect(nx - 1.5, top + 8, 3, (rows.length - 1) * rh, t.ramp[2], { cls: `grow ${S.d(0.4)}` }));
  rows.forEach((row, i) => {
    const y = top + i * rh, d = 0.5 + i * 0.7;
    const hash = createHash('sha1').update(row.message).digest('hex').slice(0, 7);
    S.add(S.rect(nx - 8, y - 8, 16, 16, i === 0 ? t.ramp[3] : t.ramp[i === rows.length - 1 ? 1 : 2], { rx: 3, cls: `pop ${S.d(d)}` }));
    let x = 100;
    const parts = [S.text(x, y + 6, hash, { size: 20, fill: t.ramp[3], weight: 700 })];
    x += 7 * 12 + 18;
    if (i === 0) {
      parts.push(S.rect(x - 8, y - 14, 14 * 12 + 16, 30, 'none', { rx: 5, stroke: t.ramp[3] }));
      parts.push(S.text(x, y + 6, '(HEAD -> main)', { size: 20, fill: t.ramp[3], weight: 700 }));
      x += 14 * 12 + 28;
    }
    const maxc = Math.floor((1240 - 170 - x) / 12);
    const msg = row.message.length > maxc ? row.message.slice(0, maxc - 1) + '~' : row.message;
    parts.push(S.text(x, y + 6, msg, { size: 20 }));
    parts.push(S.text(1240, y + 6, row.date, { size: 18, fill: t.text2, anchor: 'end' }));
    S.add(`<g class="slide ${S.d(d + 0.15)}">${parts.join('')}</g>`);
  });
  return S;
}

// 3. Stack ----------------------------------------------------------------
export function stack(cfg, theme) {
  const items = cfg.stack, per = 8, gap = 14, tw = (1200 - gap * (per - 1)) / per, th = 118, top = 84;
  const nrows = Math.ceil(items.length / per);
  const S = new Scene({ w: 1280, h: top + nrows * (th + gap) + 14, T: 12, theme, title: 'Tech stack: ' + items.map((i) => i.name).join(', ') });
  const t = theme;
  S.add(S.rect(40, 30, 14, 14, t.ramp[4], { rx: 3 }));
  S.add(S.text(66, 44, '$ ls stack/', { size: 22, weight: 700 }));
  items.forEach((it, i) => {
    const x = 40 + (i % per) * (tw + gap), y = top + Math.floor(i / per) * (th + gap);
    S.add(`<g class="flip ${S.d(0.3 + i * 0.13)}">${S.rect(x, y, tw, th, t.ramp[0], { rx: 8, stroke: t.border })}${icon(it, x + tw / 2 - 20, y + 20, 40, t.text)}${S.text(x + tw / 2, y + th - 20, it.name, { size: 16, anchor: 'middle' })}</g>`);
  });
  return S;
}
