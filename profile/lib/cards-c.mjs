import { Scene } from './svg.mjs';
import { icon } from './icons.mjs';

function wrap(text, max, lines) {
  const out = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > lines) { const keep = out.slice(0, lines); keep[lines - 1] = keep[lines - 1].slice(0, max - 1) + '~'; return keep; }
  return out;
}

// 7a. Projects heading
export function projectsHeading(cfg, theme) {
  const S = new Scene({ w: 1280, h: 110, T: 11, theme, title: 'Projects' });
  S.add(S.rect(40, 30, 14, 14, theme.ramp[4], { rx: 3 }));
  S.add(S.text(66, 44, '$ ls projects/', { size: 22, weight: 700 }));
  S.add(S.text(40, 84, `${cfg.projects.length} repositories, newest work first`, { size: 18, fill: theme.text2 }));
  for (let i = 0; i < 24; i++) S.add(S.rect(1240 - 24 * 22 + i * 22, 70, 16, 16, theme.ramp[[0, 1, 2, 3, 4, 3][i % 6]], { rx: 3, cls: `pop ${S.d(i * 0.05)}` }));
  return S;
}

// 7b. One project card
export function project(p, theme, idx) {
  const S = new Scene({ w: 630, h: 214, T: 11 + (idx % 2), theme, title: `${p.name}: ${p.description} (${p.language})` });
  const t = theme;
  S.add(S.text(30, 54, p.name.length > 34 ? p.name.slice(0, 33) + '~' : p.name, { size: 24, weight: 700, fill: t.ramp[3], cls: `fade ${S.d(0.2)}` }));
  for (let i = 0; i < 5; i++) S.add(S.rect(600 - (5 - i) * 20, 36, 14, 14, t.ramp[[1, 2, 3, 4, 3][i]], { rx: 3, cls: `pop ${S.d(0.3 + i * 0.1 + idx * 0.15)}` }));
  wrap(p.description, 54, 2).forEach((l, i) => S.add(S.text(30, 94 + i * 26, l, { size: 17, cls: `fade ${S.d(0.5 + i * 0.2)}` })));
  let x = 30;
  p.tags.slice(0, 3).forEach((tag, i) => {
    const w = tag.length * 9.6 + 22;
    S.add(`<g class="pop ${S.d(1 + i * 0.2)}">${S.rect(x, 138, w, 28, t.ramp[0], { rx: 5, stroke: t.border })}${S.text(x + w / 2, 157, tag, { size: 16, fill: t.text2, anchor: 'middle' })}</g>`);
    x += w + 10;
  });
  S.add(S.rect(30, 184, 14, 14, t.ramp[3], { rx: 3, cls: `pop ${S.d(1.6)}` }));
  S.add(S.text(54, 197, p.language, { size: 17, fill: t.text2, cls: `fade ${S.d(1.6)}` }));
  return S;
}

// 8. Link button
export function link(l, theme, idx) {
  const S = new Scene({ w: 300, h: 100, T: 10, theme, title: `${l.label}: ${l.handle}` });
  const t = theme;
  S.add(`<g class="pop ${S.d(0.2 + idx * 0.1)}">${S.rect(22, 20, 60, 60, t.ramp[0], { rx: 10, stroke: t.border })}${icon(l, 36, 34, 32, t.ramp[3])}</g>`);
  S.add(S.text(102, 48, l.label, { size: 26, weight: 700, cls: `fade ${S.d(0.5 + idx * 0.1)}` }));
  S.add(S.text(102, 74, l.handle.length > 17 ? l.handle.slice(0, 16) + '~' : l.handle, { size: 17, fill: t.text2, cls: `fade ${S.d(0.7 + idx * 0.1)}` }));
  for (let i = 0; i < 4; i++) S.add(S.rect(270 - i * 14, 14, 9, 9, t.ramp[4 - i], { rx: 2, cls: `pop ${S.d(0.6 + i * 0.12)}` }));
  return S;
}

// 9. Footer
export function footer(theme) {
  const S = new Scene({ w: 1280, h: 190, T: 11, theme, title: 'git push origin main: Everything up-to-date' });
  const t = theme, cmd = '$ git push origin main', cw = 14.4;
  [...cmd].forEach((c, i) => { if (c !== ' ') S.add(S.text(40 + i * cw, 56, c, { size: 24, weight: 700, fill: i < 1 ? t.ramp[3] : t.text, cls: `fade ${S.d(0.3 + i * 0.06)}` })); });
  const n = 50, bw = 1200 / n;
  for (let i = 0; i < n; i++) S.add(S.rect(40 + i * bw, 88, bw - 5, 26, t.ramp[1 + Math.min(3, Math.floor((i / n) * 4))], { rx: 4, cls: `pop ${S.d(2 + i * 0.05)}` }));
  S.add(S.rect(40, 138, 14, 14, t.ramp[3], { rx: 3, cls: `pop ${S.d(5)}` }));
  S.add(S.text(66, 151, 'Everything up-to-date', { size: 22, fill: t.text2, weight: 700, cls: `fade ${S.d(5)}` }));
  return S;
}
