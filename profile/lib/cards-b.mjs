import { Scene } from './svg.mjs';
import { streaks, window53, fmtDate, fmtN } from './data.mjs';

const head = (S, label) => {
  S.add(S.rect(30, 30, 14, 14, S.theme.ramp[4], { rx: 3 }));
  S.add(S.text(56, 44, label, { size: 22, weight: 700 }));
};

// 4. Stats: towers of stacked blocks on a log scale ------------------------
export function stats(data, theme) {
  const S = new Scene({ w: 630, h: 380, T: 11, theme, title: 'GitHub stats: commits, pull requests, issues, stars, repos', sample: data.sample });
  const t = theme;
  head(S, '$ gh stats');
  const items = [['commits', data.commits], ['PRs', data.prs], ['issues', data.issues], ['stars', data.stars], ['repos', data.repos]];
  const maxB = 10, bh = 15, gap = 3, base = 316, colw = 114, x0 = 30 + 114 / 2;
  const lmax = Math.log10(Math.max(...items.map((i) => i[1])) + 1) || 1;
  items.forEach(([label, v], c) => {
    const n = v <= 0 ? 0 : Math.max(1, Math.round((Math.log10(v + 1) / lmax) * maxB));
    const cx = x0 + c * colw;
    for (let k = 0; k < n; k++) {
      const lvl = 1 + Math.min(3, Math.floor((k / maxB) * 4));
      S.add(S.rect(cx - 30, base - (k + 1) * bh - k * gap, 60, bh, t.ramp[lvl], { rx: 3, cls: `drop ${S.d(0.3 + c * 0.2 + k * 0.08)}` }));
    }
    const ty = base - n * (bh + gap) - 8;
    S.add(S.text(cx, ty, fmtN(v), { size: 20, weight: 700, anchor: 'middle', cls: `fade ${S.d(0.3 + c * 0.2 + n * 0.08)}` }));
    S.add(S.text(cx, base + 30, label, { size: 16, fill: t.text2, anchor: 'middle' }));
  });
  S.add(S.rect(30, base + 5, 570, 2, t.border));
  S.add(S.text(600, 368, 'log scale', { size: 12, fill: t.text2, anchor: 'end' }));
  return S;
}

// 5. Languages: 10x10 grid, each square = 1% -------------------------------
export function languages(data, theme) {
  const S = new Scene({ w: 630, h: 380, T: 12, theme, title: 'Top languages by code size', sample: data.sample });
  const t = theme;
  head(S, '$ gh languages');
  const total = data.languages.reduce((s, l) => s + l.size, 0) || 1;
  let list = data.languages.map((l) => ({ name: l.name, pct: (l.size / total) * 100 }));
  if (list.length > 5) list = [...list.slice(0, 5), { name: 'Other', pct: list.slice(5).reduce((s, l) => s + l.pct, 0) }];
  // Largest-remainder rounding to exactly 100 squares.
  list.forEach((l) => { l.n = Math.floor(l.pct); l.rem = l.pct - l.n; });
  let left = 100 - list.reduce((s, l) => s + l.n, 0);
  [...list].sort((a, b) => b.rem - a.rem).slice(0, left).forEach((l) => l.n++);
  const shades = [6, 5, 4, 3, 2, 1];
  list.forEach((l, i) => { l.fill = l.name === 'Other' && list.length > 1 && i === list.length - 1 ? S.r7[1] : S.r7[shades[i]]; });
  const gx = 30, gy = 76, p = 27;
  let i = 0;
  list.forEach((l) => { for (let k = 0; k < l.n; k++, i++) {
    S.add(S.rect(gx + (i % 10) * p, gy + Math.floor(i / 10) * p, 23, 23, l.fill, { rx: 4, cls: `pop ${S.d(0.3 + i * 0.035)}` }));
  } });
  list.forEach((l, k) => {
    const y = 110 + k * 44, d = 0.6 + k * 0.5;
    S.add(S.rect(330, y - 14, 18, 18, l.fill, { rx: 4, cls: `pop ${S.d(d)}` }));
    S.add(S.text(360, y, l.name.length > 14 ? l.name.slice(0, 13) + '~' : l.name, { size: 18, cls: `fade ${S.d(d)}` }));
    S.add(S.text(600, y, l.pct.toFixed(1) + '%', { size: 18, fill: t.text2, anchor: 'end', cls: `fade ${S.d(d)}` }));
  });
  return S;
}

// 6. Streak ---------------------------------------------------------------
export function streak(data, theme) {
  const S = new Scene({ w: 1280, h: 320, T: 14, theme, title: 'Contribution graph and streaks', sample: data.sample });
  const t = theme;
  head(S, '$ git log --since="1 year ago"');
  const w = window53(data.days), { longest, current } = streaks(data.days);
  const gx = 40, gy = 104, p = 17;
  let lastMonth = -1, lastCol = -9;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  w.cells.forEach((c) => {
    if (c.row !== 0) return;
    const m = +c.date.slice(5, 7);
    if (m === lastMonth) return;
    lastMonth = m;
    if (c.col - lastCol < 3 || c.col > 50) return;
    lastCol = c.col;
    S.add(S.text(gx + c.col * p, gy - 14, MON[m - 1], { size: 13, fill: t.text2 }));
  });
  w.cells.forEach((c) => S.add(S.rect(gx + c.col * p, gy + c.row * p, 14, 14, t.ramp[c.level], { rx: 3, cls: `pop ${S.d(c.col * 0.03 + c.row * 0.01)}` })));
  // Longest streak lights up one day at a time.
  if (longest) {
    const inside = w.cells.filter((c) => c.date >= longest.start && c.date <= longest.end);
    const step = Math.min(0.12, 3.5 / Math.max(1, inside.length));
    inside.forEach((c, i) => S.add(S.rect(gx + c.col * p, gy + c.row * p, 14, 14, t.ramp[4], { rx: 3, cls: `lit ${S.d(3 + i * step)}` })));
  }
  // Legend
  S.add(S.text(gx, 262, 'less', { size: 13, fill: t.text2 }));
  t.ramp.forEach((c, i) => S.add(S.rect(gx + 40 + i * 19, 250, 14, 14, c, { rx: 3 })));
  S.add(S.text(gx + 40 + 5 * 19 + 4, 262, 'more', { size: 13, fill: t.text2 }));
  S.add(S.text(gx + 901 - 3, 262, `${fmtDate(w.start)} - ${fmtDate(w.end)}`, { size: 13, fill: t.text2, anchor: 'end' }));
  const range = (s) => (s ? (s.start === s.end ? fmtDate(s.start) : `${fmtDate(s.start)} - ${fmtDate(s.end)}`) : 'no streak yet');
  const px = 990;
  [
    ['total contributions', fmtN(w.total), `${fmtDate(w.start)} - ${fmtDate(w.end)}`],
    ['current streak', `${current?.len ?? 0} days`, range(current)],
    ['longest streak', `${longest?.len ?? 0} days`, range(longest)],
  ].forEach(([label, big, sub], i) => {
    const y = 86 + i * 78, d = 1 + i * 0.5;
    S.add(S.rect(px - 22, y - 4, 4, 62, t.ramp[i === 2 ? 4 : 3], { rx: 2, cls: `grow ${S.d(d)}` }));
    S.add(S.text(px, y + 8, label, { size: 15, fill: t.text2, cls: `fade ${S.d(d)}` }));
    S.add(S.text(px, y + 38, big, { size: 30, weight: 700, cls: `fade ${S.d(d)}` }));
    S.add(S.text(px, y + 58, sub, { size: 13, fill: t.text2, cls: `fade ${S.d(d)}` }));
  });
  return S;
}
